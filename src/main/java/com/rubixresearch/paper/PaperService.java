package com.rubixresearch.paper;

import com.rubixresearch.paper.dto.PaperRequestDTO;
import com.rubixresearch.paper.dto.PaperResponseDTO;
import com.rubixresearch.exception.ResourceNotFoundException;
import com.rubixresearch.paper.dto.ReviewRequestDTO;
import com.rubixresearch.users.User;
import com.rubixresearch.users.UserRepo;
import com.rubixresearch.users.UserRole;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PaperService {
    private final PaperRepo paperRepo;
    private final UserRepo userRepo;

    public PaperService(PaperRepo paperRepo, UserRepo userRepo) {
        this.paperRepo = paperRepo;
        this.userRepo = userRepo;
    }

    private PaperResponseDTO mapToResponse(Paper paper) {
        return new PaperResponseDTO(
                paper.getPaperId(),
                paper.getTitle(),
                paper.getAuthor(),
                paper.getAbstracts(),
                paper.getKeywords(),
                paper.getDescription(),
                paper.getStatus(),
                paper.getCitationsCount() != null ? paper.getCitationsCount() : 0,
                paper.getAssignedReviewerIds(),
                paper.getReviews(),
                paper.getUploadDate()
        );
    }

    public List<PaperResponseDTO> getAllPapers() {
        return paperRepo.findAll().stream().map(this::mapToResponse).toList();
    }

    public PaperResponseDTO insertPaper(PaperRequestDTO requestDTO) {
        Paper paper = new Paper(
                requestDTO.title(),
                requestDTO.author(),
                requestDTO.abstracts(),
                requestDTO.keywords(),
                requestDTO.description(),
                normalizeStatus(requestDTO.status()),
                requestDTO.citationsCount() != null ? requestDTO.citationsCount() : 0
        );
        Paper savedPaper = paperRepo.save(paper);
        return mapToResponse(savedPaper);
    }

    public PaperResponseDTO getPaperById(String paperId) {
        Paper paper = paperRepo.findById(paperId)
                .orElseThrow(() -> new ResourceNotFoundException("Paper ID: " + paperId + " not found"));
        return mapToResponse(paper);
    }

    public PaperResponseDTO updatePaper(String paperId, PaperRequestDTO requestDTO) {
        Paper paper = paperRepo.findById(paperId)
                .orElseThrow(() -> new ResourceNotFoundException("Paper ID: " + paperId + " not found"));
        paper.setTitle(requestDTO.title());
        paper.setAuthor(requestDTO.author());
        paper.setAbstracts(requestDTO.abstracts());
        paper.setKeywords(requestDTO.keywords());
        paper.setDescription(requestDTO.description());
        paper.setStatus(normalizeStatus(requestDTO.status()));
        if (requestDTO.citationsCount() != null) {
            paper.setCitationsCount(requestDTO.citationsCount());
        }

        Paper updatedPaper = paperRepo.save(paper);
        return mapToResponse(updatedPaper);
    }

    public void deletePaper(String paperId) {
        if (!paperRepo.existsById(paperId)) {
            throw new ResourceNotFoundException("Paper ID: " + paperId + " not found");
        }
        paperRepo.deleteById(paperId);
    }

    public PaperResponseDTO assignReviewer(String paperId, String staffUserId) {
        Paper paper = getPaperEntity(paperId);
        User reviewer = userRepo.findById(staffUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User ID: " + staffUserId + " not found"));
        if (UserRole.from(reviewer.getRole()) != UserRole.STAFF) {
            throw new IllegalArgumentException("Only STAFF users can be assigned for review");
        }
        if (paper.getAssignedReviewerIds() == null) {
            paper.setAssignedReviewerIds(new ArrayList<>());
        }
        if (!paper.getAssignedReviewerIds().contains(staffUserId)) {
            paper.getAssignedReviewerIds().add(staffUserId);
        }
        return mapToResponse(paperRepo.save(paper));
    }

    public PaperResponseDTO addReview(String paperId, ReviewRequestDTO requestDTO) {
        Paper paper = getPaperEntity(paperId);
        User currentUser = getCurrentUser();
        boolean assigned = paper.getAssignedReviewerIds() != null
                && paper.getAssignedReviewerIds().contains(currentUser.getUserId());
        if (!assigned && UserRole.from(currentUser.getRole()) != UserRole.ADMIN) {
            throw new IllegalArgumentException("Staff user is not assigned to review this paper");
        }
        if (paper.getReviews() == null) {
            paper.setReviews(new ArrayList<>());
        }
        paper.getReviews().add(new PaperReview(currentUser.getMail(), requestDTO.decision(), requestDTO.comments()));
        paper.setStatus(requestDTO.decision());
        return mapToResponse(paperRepo.save(paper));
    }

    public List<PaperResponseDTO> getCurrentUserLibrary() {
        User user = getCurrentUser();
        if (user.getSavedPaperIds() == null || user.getSavedPaperIds().isEmpty()) {
            return List.of();
        }
        return paperRepo.findAllById(user.getSavedPaperIds()).stream().map(this::mapToResponse).toList();
    }

    public List<String> savePaperToCurrentUserLibrary(String paperId) {
        if (!paperRepo.existsById(paperId)) {
            throw new ResourceNotFoundException("Paper ID: " + paperId + " not found");
        }
        User user = getCurrentUser();
        if (user.getSavedPaperIds() == null) {
            user.setSavedPaperIds(new ArrayList<>());
        }
        if (!user.getSavedPaperIds().contains(paperId)) {
            user.getSavedPaperIds().add(paperId);
            userRepo.save(user);
        }
        return user.getSavedPaperIds();
    }

    public List<String> removePaperFromCurrentUserLibrary(String paperId) {
        User user = getCurrentUser();
        if (user.getSavedPaperIds() != null && user.getSavedPaperIds().remove(paperId)) {
            userRepo.save(user);
        }
        return user.getSavedPaperIds() == null ? List.of() : user.getSavedPaperIds();
    }

    private Paper getPaperEntity(String paperId) {
        return paperRepo.findById(paperId)
                .orElseThrow(() -> new ResourceNotFoundException("Paper ID: " + paperId + " not found"));
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw new IllegalStateException("Authenticated user not found");
        }
        return userRepo.findByMail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));
    }

    private String normalizeStatus(String status) {
        return status == null || status.isBlank() ? "PENDING" : status.trim().toUpperCase();
    }
}
