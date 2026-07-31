package com.rubixresearch.auth.dto;

import com.rubixresearch.users.dto.UserResponseDTO;

public record AuthResponseDTO(
        String tokenType,
        String accessToken,
        UserResponseDTO user
) {
}
