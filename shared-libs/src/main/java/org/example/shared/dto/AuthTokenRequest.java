package org.example.shared.dto;

import jakarta.validation.constraints.NotBlank;

public record AuthTokenRequest(
        @NotBlank String merchantId,
        @NotBlank String apiKey
) {
}

