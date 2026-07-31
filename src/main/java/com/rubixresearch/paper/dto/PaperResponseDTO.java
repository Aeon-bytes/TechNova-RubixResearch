package com.rubixresearch.paper.dto;

import com.rubixresearch.paper.PaperReview;

import java.time.LocalDateTime;
import java.util.List;

public record PaperResponseDTO(
        String paperId,
        String title,
        String author,
        String abstracts,
        List<String> keywords,
        String description,
        String status,
        List<String> assignedReviewerIds,
        List<PaperReview> reviews,
        LocalDateTime uploadDate
) {
}
