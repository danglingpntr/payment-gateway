# Payment Gateway Microservices Scaffold

This repository is now structured as a Maven multi-module project with independent Spring Boot services and a shared library module.

## Modules

- `api-gateway-service`: API gateway entrypoint
- `auth-service`: auth endpoints + PostgreSQL configuration scaffold
- `payment-processing-service`: payment endpoint + PostgreSQL and Redis idempotency scaffold
- `payment-method-service`: payment method validation endpoint
- `transaction-management-service`: transaction service with PostgreSQL/MySQL driver support
- `notification-service`: notification service with MongoDB configuration scaffold
- `settlement-service`: Kafka settlement events consumer scaffold
- `shared-libs`: common DTOs, Kafka topics, and exceptions

## Implemented Phase-1 APIs

- `auth-service`
  - `POST /auth/token` (merchant credentials to token)
  - `GET /auth/validate?token=...`
  - `GET /auth/health`
- `payment-processing-service`
  - `POST /payments` (requires `Idempotency-Key` header)
  - `GET /payments/{paymentId}`
- `payment-method-service`
  - `GET /payment-methods/validate?method=...`
- `transaction-management-service`
  - `POST /transactions`
  - `GET /transactions/{transactionId}`
  - `GET /transactions/payment/{paymentId}`
- `notification-service`
  - `POST /notifications`
  - `GET /notifications/payment/{paymentId}`
  - `GET /notifications/health`
- `settlement-service`
  - Kafka consumer scaffold for `settlement-events`

## OpenAPI

Swagger UI is enabled for REST services at:

- `http://localhost:8081/swagger-ui.html` (`auth-service`)
- `http://localhost:8082/swagger-ui.html` (`payment-processing-service`)
- `http://localhost:8083/swagger-ui.html` (`payment-method-service`)
- `http://localhost:8084/swagger-ui.html` (`transaction-management-service`)
- `http://localhost:8085/swagger-ui.html` (`notification-service`)

Raw specs are available at `/v3/api-docs` on each service.

## Flyway migrations

Flyway is enabled for:

- `auth-service`
- `payment-processing-service`
- `transaction-management-service`

Initial migration files:

- `auth-service/src/main/resources/db/migration/V1__create_merchant_credentials.sql`
- `payment-processing-service/src/main/resources/db/migration/V1__create_payments.sql`
- `transaction-management-service/src/main/resources/db/migration/V1__create_transactions.sql`

## Gateway routes

`api-gateway-service` forwards local requests to each service:

- `/auth/**` -> `auth-service`
- `/payments/**` -> `payment-processing-service`
- `/payment-methods/**` -> `payment-method-service`
- `/transactions/**` -> `transaction-management-service`
- `/notifications/**` -> `notification-service`

## Quick start

Build all modules:

```bash
mvn clean test
```

Run one service (example: payment method service):

```bash
mvn -pl payment-method-service spring-boot:run
```

Run API gateway:

```bash
mvn -pl api-gateway-service spring-boot:run
```

Start local infra (PostgreSQL, Redis, MongoDB, Kafka):

```bash
docker compose up -d
```

Run end-to-end smoke harness (after services are running):

```bash
./scripts/e2e-smoke.sh
```

Stop local infra:

```bash
docker compose down
```

## Notes

- Service database and broker settings are in each module's `src/main/resources/application.yml`.
- The `settlement-service` Kafka consumer is disabled by default (`settlement.consumer.enabled=false`).
- Kafka consumers/producers are toggleable per service for local development:
  - `payment-processing-service`: `app.kafka.enabled=false`
  - `transaction-management-service`: `transaction.consumer.enabled=false`
  - `notification-service`: `notification.consumer.enabled=false`

