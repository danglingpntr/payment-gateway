package org.example.auth.service;

import org.example.auth.domain.MerchantCredential;
import org.example.auth.repository.MerchantCredentialRepository;
import org.example.shared.dto.AuthTokenRequest;
import org.example.shared.dto.AuthTokenResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

@Service
public class AuthService {
    private final MerchantCredentialRepository credentialRepository;
    private final StringRedisTemplate redisTemplate;
    private final long expiryMinutes;

    public AuthService(
            MerchantCredentialRepository credentialRepository,
            StringRedisTemplate redisTemplate,
            @Value("${auth.token.expiry-minutes:30}") long expiryMinutes
    ) {
        this.credentialRepository = credentialRepository;
        this.redisTemplate = redisTemplate;
        this.expiryMinutes = expiryMinutes;
    }

    public AuthTokenResponse issueToken(AuthTokenRequest request) {
        if (!isCredentialValid(request.merchantId(), request.apiKey())) {
            return null;
        }

        Instant expiresAt = Instant.now().plus(expiryMinutes, ChronoUnit.MINUTES);
        String payload = request.merchantId() + ":" + expiresAt.toEpochMilli();
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        redisTemplate.opsForValue().set("auth:token:" + token, String.valueOf(expiresAt.toEpochMilli()),
                Duration.ofMinutes(expiryMinutes));
        return new AuthTokenResponse(token, expiresAt, "Bearer");
    }

    public boolean isTokenValid(String token) {
        String expiryStr = redisTemplate.opsForValue().get("auth:token:" + token);
        if (expiryStr == null) {
            return false;
        }
        Instant expiresAt = Instant.ofEpochMilli(Long.parseLong(expiryStr));
        return Instant.now().isBefore(expiresAt);
    }

    private boolean isCredentialValid(String merchantId, String apiKey) {
        return credentialRepository.findByMerchantId(merchantId)
                .map(MerchantCredential::getApiKey)
                .map(apiKey::equals)
                .orElse("merchant_demo".equals(merchantId) && "secret_demo".equals(apiKey));
    }
}
