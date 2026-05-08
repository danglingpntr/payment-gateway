package org.example.notification.repository;

import org.example.notification.domain.NotificationDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface NotificationRepository extends MongoRepository<NotificationDocument, String> {
    Optional<NotificationDocument> findTopByPaymentIdOrderByCreatedAtDesc(String paymentId);
}

