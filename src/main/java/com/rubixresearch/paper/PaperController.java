package com.rubixresearch.paper;

import com.rubixresearch.paper.dto.PaperRequestDTO;
import com.rubixresearch.paper.dto.PaperResponseDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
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
    public List<PaperResponseDTO> getAllPapers() {
        return paperService.getAllPapers();
    }

    @GetMapping("{paperId}")
    public PaperResponseDTO getPaperById(@PathVariable String paperId) {
        return paperService.getPaperById(paperId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaperResponseDTO addPaper(@Valid @NotNull @RequestBody PaperRequestDTO requestDTO) {
        return paperService.insertPaper(requestDTO);
    }

    @PutMapping("{paperId}")
    public PaperResponseDTO updatePaper(@PathVariable String paperId, @Valid @NotNull @RequestBody PaperRequestDTO requestDTO) {
        return paperService.updatePaper(paperId, requestDTO);
    }

    @DeleteMapping("{paperId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePaper(@PathVariable String paperId) {
        paperService.deletePaper(paperId);
    }
}