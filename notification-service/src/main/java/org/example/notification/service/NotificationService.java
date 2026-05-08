package org.example.notification.service;

import org.example.notification.domain.NotificationDocument;
import org.example.notification.repository.NotificationRepository;
import org.example.shared.dto.PaymentEvent;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Optional;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public NotificationDocument create(String paymentId, String channel, String message) {
        return notificationRepository.save(new NotificationDocument(
                paymentId,
                channel,
                message,
                "PENDING",
                Instant.now()
        ));
    }

    public NotificationDocument createFromPaymentEvent(PaymentEvent event) {
        String message = "Payment " + event.paymentId() + " moved to status " + event.status();
        return create(event.paymentId(), "WEBHOOK", message);
    }

    public Optional<NotificationDocument> latestByPayment(String paymentId) {
        return notificationRepository.findTopByPaymentIdOrderByCreatedAtDesc(paymentId);
    }
}

