package org.example.paymentprocessing.service;

import org.example.paymentprocessing.domain.PaymentEntity;
import org.example.paymentprocessing.repository.PaymentRepository;
import org.example.shared.dto.PaymentEvent;
import org.example.shared.dto.PaymentRequest;
import org.example.shared.dto.PaymentResponse;
import org.example.shared.dto.PaymentStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final IdempotencyService idempotencyService;
    private final PaymentEventPublisher paymentEventPublisher;

    public PaymentService(
            PaymentRepository paymentRepository,
            IdempotencyService idempotencyService,
            PaymentEventPublisher paymentEventPublisher
    ) {
        this.paymentRepository = paymentRepository;
        this.idempotencyService = idempotencyService;
        this.paymentEventPublisher = paymentEventPublisher;
    }

    @Transactional
    public PaymentResponse createPayment(String idempotencyKey, PaymentRequest request) {
        Optional<PaymentEntity> existingByKey = paymentRepository.findByIdempotencyKey(idempotencyKey);
        if (existingByKey.isPresent()) {
            return toDuplicateResponse(existingByKey.get());
        }

        if (!idempotencyService.registerRequest(idempotencyKey)) {
            return new PaymentResponse("UNKNOWN", PaymentStatus.DUPLICATE.name(), "NO_ACTION", "Request already processed");
        }

        String paymentId = UUID.randomUUID().toString();
        Instant now = Instant.now();
        PaymentEntity payment = new PaymentEntity(
                paymentId,
                idempotencyKey,
                request.merchantId(),
                request.customerId(),
                request.amount(),
                request.currency(),
                request.paymentMethod(),
                PaymentStatus.INITIATED,
                now,
                now
        );

        payment = paymentRepository.save(payment);
        payment.setStatus(PaymentStatus.SUCCESS);
        payment = paymentRepository.save(payment);

        paymentEventPublisher.publish(new PaymentEvent(
                payment.getPaymentId(),
                payment.getMerchantId(),
                payment.getCustomerId(),
                payment.getStatus(),
                payment.getAmount(),
                payment.getCurrency(),
                Instant.now()
        ));

        return new PaymentResponse(payment.getPaymentId(), payment.getStatus().name(), "NONE", "Payment accepted");
    }

    public PaymentResponse getPayment(String paymentId) {
        return paymentRepository.findByPaymentId(paymentId)
                .map(payment -> new PaymentResponse(
                        payment.getPaymentId(),
                        payment.getStatus().name(),
                        "NONE",
                        "Payment found"
                ))
                .orElse(new PaymentResponse(paymentId, PaymentStatus.FAILED.name(), "RETRY", "Payment not found"));
    }

    private static PaymentResponse toDuplicateResponse(PaymentEntity payment) {
        return new PaymentResponse(
                payment.getPaymentId(),
                PaymentStatus.DUPLICATE.name(),
                "NO_ACTION",
                "Request already processed"
        );
    }
}

