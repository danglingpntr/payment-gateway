package org.example.shared.dto;

public record PaymentResponse(
        String paymentId,
        String status,
        String nextAction,
        String message
) {
}

