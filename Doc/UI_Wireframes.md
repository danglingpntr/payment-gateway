# Payment Gateway — UI Wireframes

Low-fidelity wireframes for the merchant dashboard that will sit on top of the
existing microservices (via `api-gateway-service` on `:8080`).

- Target users: **merchants** (log in with `merchantId` + `apiKey`)
- Surfaces covered: login, overview, payments (list + detail + new), transactions, notifications, settings
- Stack assumption: React + TypeScript + Vite + Tailwind + shadcn/ui (decided separately)

---

## 1. Site map / navigation flow

```mermaid
flowchart LR
    A[Login] -->|POST /auth/token| B[Dashboard / Overview]
    B --> C[Payments]
    B --> D[Transactions]
    B --> E[Notifications]
    B --> F[Settings / API Keys]
    C --> C1[Payment Detail]
    C --> C2[New Payment]
    C1 --> D1[Linked Transactions]
    C1 --> E1[Linked Notifications]
    D --> D2[Transaction Detail]
    E --> E2[Notification Detail]
```

## 2. Global layout (post-login)

```
+---------------------------------------------------------------------------------+
|  [PG] Payment Gateway                               merchant_demo  [v]  [Logout] |
+---------------------------------------------------------------------------------+
|          |                                                                       |
|  Nav     |                         Main content area                             |
|  ------  |                                                                       |
|  Overview|                                                                       |
|  Payments|                                                                       |
|  Transac.|                                                                       |
|  Notific.|                                                                       |
|  Settings|                                                                       |
|          |                                                                       |
|  ------  |                                                                       |
|  Help    |                                                                       |
|  Status  |                                                                       |
+---------------------------------------------------------------------------------+
```

- Top bar: brand, active merchant, environment badge (sandbox/live), logout
- Left rail (collapsible): primary sections
- Content area: page-specific layout below

---

## 3. Login

```
+-----------------------------------------------------------+
|                                                           |
|                    [PG]  Payment Gateway                  |
|                                                           |
|           +--------------------------------------+        |
|           |  Sign in to your merchant dashboard  |        |
|           |                                      |        |
|           |  Merchant ID                         |        |
|           |  [ merchant_demo_____________ ]      |        |
|           |                                      |        |
|           |  API Key                             |        |
|           |  [ ************________________ ]    |        |
|           |                                      |        |
|           |  [  Sign in  ]          Forgot key?  |        |
|           |                                      |        |
|           |  * Credentials are sent to           |        |
|           |    /auth/token and exchanged for     |        |
|           |    a short-lived Bearer token.       |        |
|           +--------------------------------------+        |
|                                                           |
+-----------------------------------------------------------+
```

API: `POST /auth/token` → store `{token, expiresAt}` in memory, auto-refresh.

---

## 4. Dashboard / Overview

```
+---------------------------------------------------------------------------------+
|  Overview                                            Range: [ Last 7 days  v ]  |
+---------------------------------------------------------------------------------+
|  +-----------------+  +-----------------+  +-----------------+  +-------------+ |
|  | Volume          |  | Successful      |  | Failed          |  | Avg amount  | |
|  |  INR 1,24,500   |  |  212            |  |  14             |  |  INR 587    | |
|  |  +8.2% vs prev  |  |  94.6%          |  |  5.4%           |  |             | |
|  +-----------------+  +-----------------+  +-----------------+  +-------------+ |
|                                                                                 |
|  +--------------------------------------+  +--------------------------------+   |
|  |  Payments over time (line chart)     |  |  Status breakdown (donut)      |   |
|  |       .-.                            |  |        SUCCESS   212           |   |
|  |      /   \     _                     |  |        FAILED     14           |   |
|  |   __/     \___/ \____                |  |        PENDING     6           |   |
|  +--------------------------------------+  +--------------------------------+   |
|                                                                                 |
|  Recent payments                                              [ View all -> ]   |
|  +-----------------------------------------------------------------------+     |
|  | Payment ID      | Customer   | Amount      | Method | Status | Time   |     |
|  | pay_abc123...   | cust-001   | INR 100.50  | CARD   | SUCCESS| 2m ago |     |
|  | pay_def456...   | cust-002   | INR  49.00  | UPI    | SUCCESS| 5m ago |     |
|  | pay_ghi789...   | cust-003   | INR 780.00  | CARD   | FAILED | 7m ago |     |
|  +-----------------------------------------------------------------------+     |
+---------------------------------------------------------------------------------+
```

APIs: `GET /payments` (list, needs pagination endpoint — to add server-side), or
derive metrics client-side from a recent slice.

---

## 5. Payments — list

```
+---------------------------------------------------------------------------------+
|  Payments                                                    [ + New payment ]  |
+---------------------------------------------------------------------------------+
|  [ Search paymentId / customer... ]   Status[ All v ] Method[ All v ] Date[ v ] |
+---------------------------------------------------------------------------------+
|  Payment ID          Customer    Amount       Method   Status    Created        |
|  --------------------------------------------------------------------------      |
|  pay_abc123-...      cust-001    INR 100.50   CARD     SUCCESS   2026-04-23 14:22|
|  pay_def456-...      cust-002    INR  49.00   UPI      SUCCESS   2026-04-23 14:18|
|  pay_ghi789-...      cust-003    INR 780.00   CARD     FAILED    2026-04-23 14:15|
|  pay_jkl012-...      cust-004    INR 250.00   WALLET   PENDING   2026-04-23 14:09|
|  ...                                                                             |
|                                                                                  |
|                                          [ < Prev ]  Page 1 of 12  [ Next > ]    |
+---------------------------------------------------------------------------------+
```

- Row click → Payment Detail
- Header button → New Payment modal (or separate page)

---

## 6. Payment — detail

```
+---------------------------------------------------------------------------------+
|  < Back to Payments                                                              |
|                                                                                  |
|  pay_abc12345-...                                         Status: [ SUCCESS ]    |
|  INR 100.50 · CARD · merchant_demo · cust-001                                    |
|  Created 2026-04-23 14:22:17                Updated 2026-04-23 14:22:18          |
|                                                                                  |
|  +-----------------------------+   +-----------------------------------+         |
|  |  Payment details            |   |  Timeline                         |         |
|  |                             |   |                                   |         |
|  |  Payment ID  pay_abc123...  |   |  * 14:22:17  INITIATED            |         |
|  |  Idem. key   bruno-1713...  |   |  * 14:22:18  SUCCESS              |         |
|  |  Merchant    merchant_demo  |   |  * 14:22:18  Event published      |         |
|  |  Customer    cust-001       |   |  * 14:22:19  Transaction saved    |         |
|  |  Amount      INR 100.50     |   |  * 14:22:19  Notification queued  |         |
|  |  Currency    INR            |   |                                   |         |
|  |  Method      CARD           |   +-----------------------------------+         |
|  +-----------------------------+                                                 |
|                                                                                  |
|  Transactions (GET /transactions/payment/{id})                                   |
|  +-----------------------------------------------------------------------+      |
|  | Transaction ID        | Status  | Amount     | Created                |      |
|  | txn_xyz...            | SUCCESS | INR 100.50 | 2026-04-23 14:22:19    |      |
|  +-----------------------------------------------------------------------+      |
|                                                                                  |
|  Notifications (GET /notifications/payment/{id})                                 |
|  +-----------------------------------------------------------------------+      |
|  | Channel  | Status   | Message                          | Created     |      |
|  | WEBHOOK  | PENDING  | Payment pay_abc... moved to ...  | 14:22:19    |      |
|  +-----------------------------------------------------------------------+      |
+---------------------------------------------------------------------------------+
```

APIs: `GET /payments/{id}`, `GET /transactions/payment/{id}`, `GET /notifications/payment/{id}`

---

## 7. New Payment (modal or dedicated page)

```
+---------------------------------------------------------+
|  Create payment                                  [ x ]  |
+---------------------------------------------------------+
|  Customer ID *                                          |
|  [ cust-001______________________________________ ]     |
|                                                         |
|  Amount *                        Currency *             |
|  [ 100.50____________ ]          [ INR v ]              |
|                                                         |
|  Payment method *                                       |
|  ( ) CARD   ( ) UPI   ( ) NET_BANKING   ( ) WALLET      |
|                                                         |
|  Idempotency key                                        |
|  [ auto-generated UUID____________ ]   [ Regenerate ]   |
|  Uniquely identifies this request; safe to retry.       |
|                                                         |
|                              [ Cancel ]  [ Submit → ]   |
+---------------------------------------------------------+
```

Flow:
1. Validate method via `GET /payment-methods/validate?method=...` (inline).
2. On submit → `POST /payments` with `Idempotency-Key`.
3. On 200 → navigate to Payment Detail with captured `paymentId`.
4. If `status === DUPLICATE` → show warning toast.

---

## 8. Transactions — list

```
+---------------------------------------------------------------------------------+
|  Transactions                                                                    |
+---------------------------------------------------------------------------------+
|  [ Search txnId / paymentId... ]    Status[ All v ]   Date[ Last 7 days v ]     |
+---------------------------------------------------------------------------------+
|  Transaction ID      Payment ID         Status    Amount      Created           |
|  -------------------------------------------------------------------------       |
|  txn_xyz123...       pay_abc123...      SUCCESS   INR 100.50  2026-04-23 14:22  |
|  txn_uvw456...       pay_def456...      SUCCESS   INR  49.00  2026-04-23 14:18  |
|  txn_rst789...       pay_ghi789...      FAILED    INR 780.00  2026-04-23 14:15  |
|                                                                                  |
|                                            [ < Prev ]  Page 1 of 5  [ Next > ]   |
+---------------------------------------------------------------------------------+
```

- Row click → Transaction detail (`GET /transactions/{id}`)
- Payment ID cell → link to corresponding Payment detail

---

## 9. Notifications — list

```
+---------------------------------------------------------------------------------+
|  Notifications                                                                   |
+---------------------------------------------------------------------------------+
|  Channel[ All v ]  Status[ All v ]  [ Search paymentId... ]                     |
+---------------------------------------------------------------------------------+
|  Payment ID        Channel    Status    Message                     Created     |
|  -------------------------------------------------------------------------       |
|  pay_abc123...     WEBHOOK    PENDING   Payment pay_abc... moved... 14:22:19   |
|  pay_def456...     WEBHOOK    SENT      Payment pay_def... moved... 14:18:04   |
|  pay_ghi789...     EMAIL      FAILED    Payment pay_ghi... moved... 14:15:55   |
|                                                                                  |
|                                           [ < Prev ]  Page 1 of 3  [ Next > ]    |
+---------------------------------------------------------------------------------+
```

---

## 10. Settings — API keys & profile

```
+---------------------------------------------------------------------------------+
|  Settings                                                                        |
+---------------------------------------------------------------------------------+
|  Profile                                                                         |
|  +--------------------------------------------------------------+                |
|  |  Merchant ID:   merchant_demo                                |                |
|  |  Display name:  [ Demo Merchant Pvt Ltd_____ ]   [ Save ]    |                |
|  |  Environment:   [ Sandbox v ]                                |                |
|  +--------------------------------------------------------------+                |
|                                                                                  |
|  API keys                                                    [ + New key ]      |
|  +--------------------------------------------------------------+                |
|  |  Label           Key (last 4)   Created      Status          |                |
|  |  Primary         ...emo         2026-04-01   Active   [ ... ]|                |
|  |  CI tests        ...abz         2026-04-15   Active   [ ... ]|                |
|  +--------------------------------------------------------------+                |
|                                                                                  |
|  Session                                                                         |
|  +--------------------------------------------------------------+                |
|  |  Token issued at 14:20, expires at 14:50    [ Refresh now ]  |                |
|  +--------------------------------------------------------------+                |
+---------------------------------------------------------------------------------+
```

---

## 11. Empty, loading, error states (shared)

```
  Empty                             Loading                        Error
+--------------+                +--------------+               +-------------------+
|   ( icon )   |                |   [spinner]  |               | !  Something      |
|              |                |              |               |    went wrong     |
| No payments  |                |  Loading...  |               | [ Retry ]         |
| yet.         |                |              |               |                   |
| [ Create +]  |                |              |               |                   |
+--------------+                +--------------+               +-------------------+
```

---

## 12. Responsive breakpoints

- **>= 1280px**: sidebar + content, cards in 4-up grid on Overview
- **768px–1279px**: sidebar collapses to icons; cards in 2-up grid
- **< 768px**: hamburger menu (sidebar becomes drawer); cards stack single-column; tables become card lists

---

## 13. API → screen mapping

| Screen | Endpoint(s) |
|---|---|
| Login | `POST /auth/token` |
| Any authed request | `Authorization: Bearer {{token}}`; optional `GET /auth/validate` on boot |
| Overview | `GET /payments` (paginated; aggregate client-side) |
| Payments list | `GET /payments` (server-side filters/pagination — **to add**) |
| Payment detail | `GET /payments/{id}`, `GET /transactions/payment/{id}`, `GET /notifications/payment/{id}` |
| New payment | `GET /payment-methods/validate`, `POST /payments` w/ `Idempotency-Key` |
| Transactions list | `GET /transactions` (**to add**) |
| Transaction detail | `GET /transactions/{id}` |
| Notifications list | `GET /notifications` (**to add**) |
| Settings | no backend change today; key mgmt is future work |

> Endpoints marked **to add** don't exist yet in the backend — they will need to be implemented when the UI reaches those screens. For v1 we can start with Login, New Payment, and Payment Detail (all already supported).

---

## 14. Suggested build order (v1 slice)

1. App shell + auth (login, token in memory, protected routes)
2. New Payment form → Payment Detail
3. Payment Detail with linked transactions + notifications
4. Payments list (backed by a new `GET /payments` endpoint to be added)
5. Overview metrics
6. Transactions list + Notifications list
7. Settings / API keys
