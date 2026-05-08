package org.example.paymentmethod.api;

import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Set;

@Validated
@RestController
@RequestMapping("/payment-methods")
public class PaymentMethodController {
    private static final Set<String> SUPPORTED_METHODS = Set.of("CARD", "UPI", "NET_BANKING", "WALLET");

    @GetMapping("/validate")
    public ResponseEntity<ValidationResponse> validate(@RequestParam @NotBlank String method) {
        boolean valid = SUPPORTED_METHODS.contains(method.toUpperCase());
        return ResponseEntity.ok(new ValidationResponse(method, valid));
    }

    public record ValidationResponse(String method, boolean valid) {
    }
}

