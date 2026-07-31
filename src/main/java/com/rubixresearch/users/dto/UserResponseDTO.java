package com.rubixresearch.users.dto;

import java.time.LocalDateTime;

public record UserResponseDTO(
        String userId,
        String name,
        String mail,
        String role,
        String department,
        String status,
        LocalDateTime createdAt
) {
}
