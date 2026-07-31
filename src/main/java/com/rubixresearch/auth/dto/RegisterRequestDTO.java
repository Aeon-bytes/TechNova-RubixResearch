package com.rubixresearch.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequestDTO(
        @NotBlank
        String name,
        @NotBlank
        @Email
        String mail,
        @NotBlank
        @Size(min = 8)
        String password,
        String role,
        String department
) {
}
