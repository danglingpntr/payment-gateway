package org.example.transaction.repository;

import org.example.transaction.domain.TransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TransactionRepository extends JpaRepository<TransactionEntity, Long> {
    Optional<TransactionEntity> findByTransactionId(String transactionId);

    Optional<TransactionEntity> findTopByPaymentIdOrderByCreatedAtDesc(String paymentId);
}

