package com.rubixresearch.paper;

import com.rubixresearch.paper.dto.PaperRequestDTO;
import com.rubixresearch.paper.dto.PaperResponseDTO;
import com.rubixresearch.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PaperService {
    private final PaperRepo paperRepo;

    public PaperService(PaperRepo paperRepo) {
        this.paperRepo = paperRepo;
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
                requestDTO.status()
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
        paper.setStatus(requestDTO.status());

        Paper updatedPaper = paperRepo.save(paper);
        return mapToResponse(updatedPaper);
    }

    public void deletePaper(String paperId) {
        if (!paperRepo.existsById(paperId)) {
            throw new ResourceNotFoundException("Paper ID: " + paperId + " not found");
        }
        paperRepo.deleteById(paperId);
    }
}
