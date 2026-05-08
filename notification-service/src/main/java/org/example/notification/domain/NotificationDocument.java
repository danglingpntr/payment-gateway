package org.example.notification.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "notifications")
public class NotificationDocument {
    @Id
    private String id;

    private String paymentId;
    private String channel;
    private String message;
    private String status;
    private Instant createdAt;

    public NotificationDocument() {
    }

    public NotificationDocument(String paymentId, String channel, String message, String status, Instant createdAt) {
        this.paymentId = paymentId;
        this.channel = channel;
        this.message = message;
        this.status = status;
        this.createdAt = createdAt;
    }

    public String getId() {
        return id;
    }

    public String getPaymentId() {
        return paymentId;
    }

    public String getChannel() {
        return channel;
    }

    public String getMessage() {
        return message;
    }

    public String getStatus() {
        return status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}

