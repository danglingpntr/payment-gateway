package org.example.shared.constants;

public final class KafkaTopics {
    public static final String PAYMENT_EVENTS = "payment-events";
    public static final String TRANSACTION_EVENTS = "transaction-events";
    public static final String NOTIFICATION_EVENTS = "notification-events";
    public static final String SETTLEMENT_EVENTS = "settlement-events";

    private KafkaTopics() {
    }
}

