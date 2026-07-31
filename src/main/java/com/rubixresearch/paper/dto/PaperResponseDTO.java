package com.rubixresearch.paper.dto;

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
        LocalDateTime uploadDate
) {
}
