package org.example.shared.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record SettlementEvent(
        String settlementId,
        String paymentId,
        String merchantId,
        BigDecimal amount,
        String currency,
        Instant createdAt
) {
}

