package org.example.notification.consumer;

import org.example.notification.service.NotificationService;
import org.example.shared.constants.KafkaTopics;
import org.example.shared.dto.PaymentEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class PaymentEventConsumer {
    private static final Logger LOGGER = LoggerFactory.getLogger(PaymentEventConsumer.class);
    private final NotificationService notificationService;

    public PaymentEventConsumer(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @KafkaListener(
            topics = KafkaTopics.PAYMENT_EVENTS,
            groupId = "notification-service",
            autoStartup = "${notification.consumer.enabled:false}"
    )
    public void consume(PaymentEvent event) {
        notificationService.createFromPaymentEvent(event);
        LOGGER.info("Created notification for paymentId={}", event.paymentId());
    }
}

