package org.example.paymentprocessing.service;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
public class IdempotencyService {
    private static final Duration DEFAULT_TTL = Duration.ofHours(1);
    private final StringRedisTemplate redisTemplate;

    public IdempotencyService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public boolean registerRequest(String idempotencyKey) {
        Boolean success = redisTemplate.opsForValue().setIfAbsent(idempotencyKey, "processed", DEFAULT_TTL);
        return Boolean.TRUE.equals(success);
    }
}
