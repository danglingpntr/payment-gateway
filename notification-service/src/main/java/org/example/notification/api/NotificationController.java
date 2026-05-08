package org.example.notification.api;

import org.example.notification.domain.NotificationDocument;
import org.example.notification.service.NotificationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/notifications")
public class NotificationController {
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping
    public ResponseEntity<NotificationDocument> create(@RequestBody NotificationCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(notificationService.create(request.paymentId(), request.channel(), request.message()));
    }

    @GetMapping("/payment/{paymentId}")
    public ResponseEntity<?> latestByPayment(@PathVariable String paymentId) {
        return notificationService.latestByPayment(paymentId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Notification not found", "paymentId", paymentId)));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("service", "notification-service", "status", "UP"));
    }

    public record NotificationCreateRequest(String paymentId, String channel, String message) {
    }
}

