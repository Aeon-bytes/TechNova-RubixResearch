package com.rubixresearch.users.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserRequestDTO(
        @NotBlank
        String name,
        @NotBlank
        @Email
        String mail,
        @Size(min = 8)
        String password,
        String role,
        String department,
        String status
) {
}
