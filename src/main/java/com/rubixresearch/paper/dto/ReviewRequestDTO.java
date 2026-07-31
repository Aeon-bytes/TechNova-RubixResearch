package com.rubixresearch.paper.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ReviewRequestDTO(
        @NotBlank
        @Pattern(regexp = "APPROVED|REJECTED|CHANGES_REQUESTED", message = "must be APPROVED, REJECTED, or CHANGES_REQUESTED")
        String decision,
        @NotBlank
        String comments
) {
}
