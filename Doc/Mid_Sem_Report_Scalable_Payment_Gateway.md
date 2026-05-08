# Mid-Semester Project Report
## Scalable Payment Gateway Using Microservices

### Student Details
- Name: ____________________
- Roll Number: ____________________
- Program/Semester: ____________________
- Department: ____________________
- Guide: ____________________
- Submission Date: 23 March 2026

---

## 1. Abstract
This mid-semester report explains the work done so far on building a scalable payment gateway using microservices. The project started from a practical problem: monolithic payment systems often slow down during traffic spikes, are hard to change quickly, and can fail in ways that affect the whole system. To solve this, the payment platform is broken into smaller services that can be developed, deployed, and scaled independently. An API Gateway is used as the main entry point, and Kafka is used for asynchronous communication so that non-critical tasks do not block the core payment flow.

So far, the design for major services is completed, including authentication, payment processing, transaction management, notification, and settlement. The payment lifecycle and state transitions are defined, key API contracts are drafted, and storage and messaging choices are finalized. Current development is focused on building a solid, scalable base with idempotency handling, reliability patterns, and basic monitoring and security controls. Phase 1 targets are p95 latency <= 300 ms, p99 latency <= 700 ms, availability >= 99.9%, and sustained throughput of 2,000 TPS. These milestones provide a strong foundation for a production-ready high-volume payment system in the next phases.

## 2. Problem Statement
Traditional monolithic payment systems struggle with:
- Limited scalability during traffic spikes such as sales and festivals
- High coupling between services
- Single points of failure
- Slow deployment and innovation cycles

These limitations impact transaction success rates, customer experience, and operational agility.

## 3. Solution Objective
Design a highly scalable, fault-tolerant, and secure payment gateway using microservices architecture capable of handling high transaction volumes with minimal latency.

Phase-1 emphasis is scalability and reliability, while security and fraud controls are kept at a practical baseline.

## 4. Project Scope
### 4.1 In Scope
- API Gateway and authentication baseline
- Payment orchestration and transaction state management
- Event-driven communication using Kafka
- Transaction, notification, and settlement integration points
- Kubernetes-ready deployment model
- Performance and scaling strategy

### 4.2 Out of Scope in Mid-Sem/Phase 1
- Full multi-geo acquirer integrations
- End-to-end PCI certification execution
- Full chargeback dispute portal
- Advanced ML-based fraud scoring in critical path

## 5. System Architecture and Design
### 5.1 Architectural Style
- Microservices architecture
- API Gateway pattern
- Event-driven communication
- Database-per-service
- Eventual consistency with Saga-style coordination

### 5.2 Core Services
1. API Gateway Service
2. Authentication and Authorization Service
3. Payment Processing Service
4. Payment Method Service
5. Transaction Management Service
6. Notification Service
7. Settlement and Reconciliation Service

### 5.3 Payment Transaction Flow
1. Client submits payment request to gateway.
2. Gateway authenticates request and routes to Payment Service.
3. Payment Service validates payload and idempotency key.
4. Transaction record is created with INITIATED state.
5. Authorization processing updates state to SUCCESS, FAILED, or PENDING.
6. Domain events are published for transaction logging, notification, and settlement processing.

### 5.4 Transaction State Model
- INITIATED
- SUCCESS
- FAILED
- PENDING

This model enables deterministic state transitions and better observability for asynchronous workflows.

## 6. Data and Communication Design
### 6.1 Storage Strategy
- Auth Service: PostgreSQL
- Payment Service: PostgreSQL
- Transaction Service: PostgreSQL/MySQL
- Notification Service: MongoDB
- Cache and idempotency store: Redis

Design principles:
- No shared write database across services
- Bounded-context ownership of data
- Eventual consistency across services

### 6.2 Communication Model
Synchronous:
- REST APIs between client, gateway, and core services

Asynchronous Kafka topics:
- payment-events
- transaction-events
- notification-events
- settlement-events

Optional future topics:
- fraud-alerts
- chargeback-events

## 7. Scalability, Reliability, and Security Design
### 7.1 Scalability Strategy
- Stateless service instances for horizontal scaling
- Redis for hot-path reads and idempotency handling
- Kafka partitioning for parallel event throughput
- Kubernetes HPA based on CPU/RPS/latency signals
- Connection pooling and backpressure controls

### 7.2 Reliability Strategy
- Circuit breakers between critical dependencies
- Timeout + retry with jitter
- Bulkheads for isolation
- Dead-letter handling for failed asynchronous events
- Graceful degradation and load shedding under overload

### 7.3 Security Baseline in Current Phase
- TLS for external traffic
- JWT-based authentication for APIs
- Secret management using environment variables (dev) and Kubernetes Secrets (higher environments)
- Basic audit logs for payment lifecycle actions

## 8. Design and Development Completed (Mid-Sem Status)
The following work has been completed in the current semester phase:

### 8.1 Completed Design Work
- Finalized problem framing, scope, and scalability-first objective
- Defined service boundaries and microservice responsibilities
- Designed end-to-end payment flow and transaction state machine
- Defined asynchronous event model and Kafka topic plan
- Finalized storage strategy with database-per-service principle
- Defined initial SLO targets and core SLIs

### 8.2 Completed Development Planning Artifacts
- Implementation roadmap split into 3 phases
- Baseline checklist for reliability, observability, security, and testing
- API contract draft for payment initiation and status tracking
- Deployment architecture blueprint using Docker and Kubernetes

### 8.3 Work In Progress
- Local development stack setup (PostgreSQL, Redis, Kafka)
- Gateway, Auth, and Payment vertical slice implementation
- Idempotency and basic transaction lifecycle persistence

## 9. Performance Targets and Validation Plan
### 9.1 Phase-1 Target Metrics
- p95 end-to-end payment latency <= 300 ms
- p99 latency <= 700 ms
- Availability >= 99.9%
- Sustained throughput target: 2,000 TPS

### 9.2 Validation Approach
- Unit testing for business logic
- API contract testing between services
- Integration testing with Kafka, Redis, and databases
- Load testing at stepped traffic tiers
- Failure injection for resiliency behavior

## 10. Risks Identified and Mitigation
- Capacity bottlenecks during burst events: mitigated through autoscaling policy tuning and load tests
- Eventual consistency complexity: mitigated using clear Saga/event ownership and observability
- Operational overhead from distributed services: mitigated with automation and runbooks
- Data quality and event schema drift: mitigated with schema validation and governance

## 11. Work Plan for Next Semester
1. Complete core vertical slice implementation with end-to-end transaction persistence.
2. Add reliability controls (retry, circuit breaker, dead-letter processing).
3. Implement observability baseline dashboards and alerts.
4. Containerize all services and deploy to Kubernetes with HPA policies.
5. Execute performance tests up to 2,000 TPS and tune bottlenecks.
6. Integrate transaction, notification, and settlement services.

## 12. Expected Outcomes
- Stable and resilient high-throughput payment processing pipeline
- Independently scalable gateway, payment, and transaction services
- Improved fault isolation and release agility compared to monoliths
- Foundation for advanced modules such as fraud scoring and multi-region scaling

## 13. Conclusion
The project has completed key mid-semester milestones in architecture and development planning for a scalable payment gateway. The current design emphasizes modularity, horizontal scalability, and operational resilience while maintaining a practical security baseline. The next phase will focus on implementation hardening, load validation, and operational readiness to meet throughput and latency goals.

## 14. References
1. Project document: Scalable Payment Gateway - Project Document.
2. Implementation checklist: Scalable Payment Gateway - Implementation Checklist.
3. Standard patterns for microservices, event-driven systems, and cloud-native deployment.
