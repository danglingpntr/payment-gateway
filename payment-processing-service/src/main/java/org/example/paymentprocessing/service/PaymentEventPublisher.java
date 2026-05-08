package org.example.paymentprocessing.service;

import org.example.shared.dto.PaymentEvent;

public interface PaymentEventPublisher {
    void publish(PaymentEvent event);
}

