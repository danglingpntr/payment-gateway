package org.example.auth.repository;

import org.example.auth.domain.MerchantCredential;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MerchantCredentialRepository extends JpaRepository<MerchantCredential, Long> {
    Optional<MerchantCredential> findByMerchantId(String merchantId);
}

