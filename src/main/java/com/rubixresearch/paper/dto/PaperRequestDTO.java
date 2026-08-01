package com.rubixresearch.paper.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record PaperRequestDTO(
        @NotBlank
        String title,
        String author,
        String abstracts,
        List<String> keywords,
        String description,
        @Pattern(regexp = "PENDING|APPROVED|REJECTED|CHANGES_REQUESTED", message = "must be PENDING, APPROVED, REJECTED, or CHANGES_REQUESTED")
        String status,
        @JsonProperty("citations_count")
        @JsonAlias({"citationsCount", "citations", "citations_count"})
        Integer citationsCount
) {}
