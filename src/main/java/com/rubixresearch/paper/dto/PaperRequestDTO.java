package com.rubixresearch.paper.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.List;

public record PaperRequestDTO(
        @NotBlank
        String title,
        String author,
        String abstracts,
        List<String> keywords,
        String description,
        String status
) {}
