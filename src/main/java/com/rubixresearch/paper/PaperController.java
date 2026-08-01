package com.rubixresearch.paper;

import com.rubixresearch.paper.dto.PaperRequestDTO;
import com.rubixresearch.paper.dto.PaperResponseDTO;
import com.rubixresearch.paper.dto.ReviewRequestDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/papers")
public class PaperController {

    private final PaperService paperService;

    public PaperController(PaperService paperService) {
        this.paperService = paperService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('STUDENT','STAFF','ADMIN')")
    public List<PaperResponseDTO> getAllPapers() {
        return paperService.getAllPapers();
    }

    @GetMapping("{paperId}")
    @PreAuthorize("hasAnyRole('STUDENT','STAFF','ADMIN')")
    public PaperResponseDTO getPaperById(@PathVariable String paperId) {
        return paperService.getPaperById(paperId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public PaperResponseDTO addPaper(@Valid @NotNull @RequestBody PaperRequestDTO requestDTO) {
        return paperService.insertPaper(requestDTO);
    }

    @PutMapping("{paperId}")
    @PreAuthorize("hasRole('ADMIN')")
    public PaperResponseDTO updatePaper(@PathVariable String paperId, @Valid @NotNull @RequestBody PaperRequestDTO requestDTO) {
        return paperService.updatePaper(paperId, requestDTO);
    }

    @PostMapping("{paperId}/assign-reviewer/{staffUserId}")
    @PreAuthorize("hasRole('ADMIN')")
    public PaperResponseDTO assignReviewer(@PathVariable String paperId, @PathVariable String staffUserId) {
        return paperService.assignReviewer(paperId, staffUserId);
    }

    @PostMapping("{paperId}/reviews")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public PaperResponseDTO reviewPaper(@PathVariable String paperId, @Valid @RequestBody ReviewRequestDTO requestDTO) {
        return paperService.addReview(paperId, requestDTO);
    }

    @GetMapping("library/me")
    @PreAuthorize("hasAnyRole('STUDENT','STAFF','ADMIN')")
    public List<PaperResponseDTO> getMyLibrary() {
        return paperService.getCurrentUserLibrary();
    }

    @PostMapping("{paperId}/library")
    @PreAuthorize("hasAnyRole('STUDENT','STAFF','ADMIN')")
    public List<String> savePaperToLibrary(@PathVariable String paperId) {
        return paperService.savePaperToCurrentUserLibrary(paperId);
    }

    @DeleteMapping("{paperId}/library")
    @PreAuthorize("hasAnyRole('STUDENT','STAFF','ADMIN')")
    public List<String> removePaperFromLibrary(@PathVariable String paperId) {
        return paperService.removePaperFromCurrentUserLibrary(paperId);
    }

    @DeleteMapping("{paperId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void deletePaper(@PathVariable String paperId) {
        paperService.deletePaper(paperId);
    }
}
