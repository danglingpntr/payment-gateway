package org.example.shared.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record PaymentEvent(
        String paymentId,
        String merchantId,
        String customerId,
        PaymentStatus status,
        BigDecimal amount,
        String currency,
        Instant createdAt
) {
}

