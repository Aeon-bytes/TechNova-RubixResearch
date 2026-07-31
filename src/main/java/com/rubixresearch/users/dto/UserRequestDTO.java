package com.rubixresearch.users.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record UserRequestDTO(
        @NotBlank
        String name,
        @NotBlank
        @Email
        String mail,
        String password,
        String role,
        String department,
        String status
) {
}
