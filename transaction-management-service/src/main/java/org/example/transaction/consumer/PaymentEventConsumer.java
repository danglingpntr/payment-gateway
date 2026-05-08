package org.example.transaction.consumer;

import org.example.shared.constants.KafkaTopics;
import org.example.shared.dto.PaymentEvent;
import org.example.transaction.service.TransactionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class PaymentEventConsumer {
    private static final Logger LOGGER = LoggerFactory.getLogger(PaymentEventConsumer.class);
    private final TransactionService transactionService;

    public PaymentEventConsumer(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @KafkaListener(
            topics = KafkaTopics.PAYMENT_EVENTS,
            groupId = "transaction-management-service",
            autoStartup = "${transaction.consumer.enabled:false}"
    )
    public void consume(PaymentEvent event) {
        transactionService.createFromPaymentEvent(event);
        LOGGER.info("Stored transaction for paymentId={}", event.paymentId());
    }
}

