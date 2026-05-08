package org.example.paymentprocessing.service;

import org.example.shared.dto.PaymentEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "app.kafka", name = "enabled", havingValue = "false", matchIfMissing = true)
public class LoggingPaymentEventPublisher implements PaymentEventPublisher {
    private static final Logger LOGGER = LoggerFactory.getLogger(LoggingPaymentEventPublisher.class);

    @Override
    public void publish(PaymentEvent event) {
        LOGGER.info("Kafka disabled. Event logged paymentId={}, status={}", event.paymentId(), event.status());
    }
}

