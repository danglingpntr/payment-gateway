package org.example.transaction.service;

import org.example.shared.dto.PaymentEvent;
import org.example.shared.dto.TransactionRequest;
import org.example.shared.dto.TransactionResponse;
import org.example.transaction.domain.TransactionEntity;
import org.example.transaction.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
public class TransactionService {
    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public TransactionResponse create(TransactionRequest request) {
        TransactionEntity entity = new TransactionEntity(
                UUID.randomUUID().toString(),
                request.paymentId(),
                request.status(),
                request.amount(),
                request.currency(),
                Instant.now()
        );

        TransactionEntity saved = transactionRepository.save(entity);
        return toResponse(saved);
    }

    public TransactionResponse createFromPaymentEvent(PaymentEvent event) {
        TransactionRequest request = new TransactionRequest(
                event.paymentId(),
                event.status(),
                event.amount(),
                event.currency()
        );
        return create(request);
    }

    public Optional<TransactionResponse> findByTransactionId(String transactionId) {
        return transactionRepository.findByTransactionId(transactionId).map(this::toResponse);
    }

    public Optional<TransactionResponse> findLatestByPaymentId(String paymentId) {
        return transactionRepository.findTopByPaymentIdOrderByCreatedAtDesc(paymentId).map(this::toResponse);
    }

    private TransactionResponse toResponse(TransactionEntity entity) {
        return new TransactionResponse(
                entity.getTransactionId(),
                entity.getPaymentId(),
                entity.getStatus(),
                entity.getCreatedAt()
        );
    }
}

