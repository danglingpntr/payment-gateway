# Payment Gateway — Bruno Collection

A [Bruno](https://www.usebruno.com/) collection for every HTTP endpoint exposed by the payment-gateway microservices.

## Open the collection

1. Install Bruno (`brew install bruno` on macOS, or download from the site).
2. In Bruno: **Collection → Open Collection…** and pick the `bruno/` folder in this repo.
3. Pick an environment (top-right selector):
   - **EKS Gateway** — everything goes through the public EKS API Gateway URL (`http://a0d6e175d44bf496696e8d954b1dea6c-855411814.ap-south-1.elb.amazonaws.com:8080`).
   - **Local Gateway** — everything goes through `http://localhost:8080` (the `api-gateway-service`). Recommended.
   - **Local Direct** — each service is hit on its own port (`8081` auth, `8082` payments, `8083` methods, `8084` transactions, `8085` notifications). Useful when the gateway is down.

## Folders

- **Auth** — `POST /auth/token`, `GET /auth/validate`, `GET /auth/health`
- **Payment Processing** — `POST /payments` (with `Idempotency-Key`), `GET /payments/{paymentId}`
- **Payment Method** — `GET /payment-methods/validate?method=...`
- **Transactions** — `POST /transactions`, `GET /transactions/{id}`, `GET /transactions/payment/{paymentId}`, `GET /transactions/health`
- **Notifications** — `POST /notifications`, `GET /notifications/payment/{paymentId}`, `GET /notifications/health`

## Suggested run order

1. **Auth / Issue Token** — saves `{{token}}` into the environment.
2. **Payment Processing / Create Payment** — pre-request script auto-generates a fresh `{{idempotencyKey}}`; post-response script saves `{{paymentId}}`.
3. **Payment Processing / Get Payment**
4. **Transactions / Create Transaction** — saves `{{transactionId}}`.
5. **Transactions / Get Transaction By Id** and **Get Latest Transaction By Payment**
6. **Notifications / Create Notification** and **Get Latest By Payment**

You can also use Bruno's **Run Collection** to execute all of them in order.

## Default credentials

Seeded by Flyway in `merchant_credentials`:

- `merchantId`: `merchant_demo`
- `apiKey`: `secret_demo`

Override them in the collection variables (`collection.bru`) or per-environment.
