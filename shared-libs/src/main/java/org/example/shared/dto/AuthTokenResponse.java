package org.example.shared.dto;

import java.time.Instant;

public record AuthTokenResponse(
        String token,
        Instant expiresAt,
        String tokenType
) {
}

