package org.example.paymentprocessing.repository;

import org.example.paymentprocessing.domain.PaymentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentRepository extends JpaRepository<PaymentEntity, Long> {
    Optional<PaymentEntity> findByPaymentId(String paymentId);

    Optional<PaymentEntity> findByIdempotencyKey(String idempotencyKey);
}

