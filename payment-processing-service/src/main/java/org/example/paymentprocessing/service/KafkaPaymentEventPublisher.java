package org.example.paymentprocessing.service;

import org.example.shared.constants.KafkaTopics;
import org.example.shared.dto.PaymentEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "app.kafka", name = "enabled", havingValue = "true")
public class KafkaPaymentEventPublisher implements PaymentEventPublisher {
    private static final Logger LOGGER = LoggerFactory.getLogger(KafkaPaymentEventPublisher.class);
    private final KafkaTemplate<String, PaymentEvent> kafkaTemplate;

    public KafkaPaymentEventPublisher(KafkaTemplate<String, PaymentEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    @Override
    public void publish(PaymentEvent event) {
        kafkaTemplate.send(KafkaTopics.PAYMENT_EVENTS, event.paymentId(), event);
        LOGGER.info("Published payment event paymentId={}, status={}", event.paymentId(), event.status());
    }
}

