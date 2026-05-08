package org.example.settlement.consumer;

import org.example.shared.constants.KafkaTopics;
import org.example.shared.dto.SettlementEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class SettlementEventConsumer {
    private static final Logger LOGGER = LoggerFactory.getLogger(SettlementEventConsumer.class);

    @KafkaListener(
            topics = KafkaTopics.SETTLEMENT_EVENTS,
            groupId = "settlement-service",
            autoStartup = "${settlement.consumer.enabled:false}"
    )
    public void consume(SettlementEvent event) {
        LOGGER.info("Received settlement event settlementId={}, paymentId={}", event.settlementId(), event.paymentId());
    }
}

