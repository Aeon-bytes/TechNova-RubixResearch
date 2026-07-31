package com.rubixresearch.users.dto;

import java.time.LocalDateTime;
import java.util.List;

public record UserResponseDTO(
        String userId,
        String name,
        String mail,
        String role,
        String department,
        String status,
        List<String> savedPaperIds,
        LocalDateTime createdAt
) {
}
