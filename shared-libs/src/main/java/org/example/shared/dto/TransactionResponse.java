package org.example.shared.dto;

import java.time.Instant;

public record TransactionResponse(
        String transactionId,
        String paymentId,
        PaymentStatus status,
        Instant createdAt
) {
}

