# payment-ui

Merchant-facing dashboard for the Payment Gateway microservices.

- **Stack**: React 18 + TypeScript + Vite + Tailwind CSS
- **Data**: TanStack Query + `fetch`
- **Forms**: React Hook Form + Zod
- **Icons**: lucide-react
- **Routing**: React Router v6
- **Dev proxy**: all `/auth`, `/payments`, `/payment-methods`, `/transactions`, `/notifications` requests are forwarded to the API gateway on `http://localhost:8080`.

## Screens

| Route | Status | Notes |
|---|---|---|
| `/login` | ✅ wired | `POST /auth/token` |
| `/` (Overview) | ⚠️ placeholder metrics | Needs a `GET /payments` list endpoint for aggregates |
| `/payments` | ⚠️ lookup-only | Needs a `GET /payments` list endpoint |
| `/payments/new` | ✅ wired | `GET /payment-methods/validate` + `POST /payments` (with `Idempotency-Key`) |
| `/payments/:paymentId` | ✅ wired | `GET /payments/{id}` + linked transaction + notification |
| `/transactions` | ✅ wired (single-record) | `GET /transactions/{id}` and `GET /transactions/payment/{id}` |
| `/notifications` | ✅ wired (single-record) | `GET /notifications/payment/{id}` |
| `/settings` | ✅ info-only | Shows session + merchant info |

## Running locally

```bash
cd payment-ui
npm install
npm run dev
```

Opens at `http://localhost:5173`. Make sure the stack is up first:

```bash
docker compose up -d
# ensure auth-service, api-gateway-service, payment-processing-service are running
```

Login with the seeded credentials:

- Merchant ID: `merchant_demo`
- API key: `secret_demo`

## Production build

```bash
npm run build
```

Produces a static bundle in `dist/` that can be served by any static host or the provided nginx image:

```bash
docker build -t payment-ui .
docker run --rm -p 8088:80 --network payment-network payment-ui
```

The nginx config proxies `/auth|/payments|/payment-methods|/transactions|/notifications` to `http://api-gateway-service:8080` so the SPA uses same-origin fetch (no CORS setup needed).

## Add to docker-compose

```yaml
  payment-ui:
    build:
      context: ./payment-ui
      dockerfile: Dockerfile
    container_name: payment-ui
    ports:
      - "8088:80"
    depends_on:
      - api-gateway-service
    networks:
      - payment-network
```

Then open `http://localhost:8088`.

## Project layout

```
src/
├── App.tsx              # routes
├── main.tsx             # bootstrap (QueryClient, AuthProvider, Router)
├── index.css            # Tailwind entry
├── lib/
│   ├── api.ts           # typed fetch client + token injection
│   └── utils.ts         # cn(), formatters, idempotency-key helper
├── hooks/
│   └── useAuth.tsx      # AuthProvider + useAuth
├── components/
│   ├── Layout.tsx
│   ├── Sidebar.tsx
│   ├── TopBar.tsx
│   ├── ProtectedRoute.tsx
│   └── ui/              # Button, Input, Card, Badge, Spinner
├── pages/               # one file per route
└── types/api.ts         # mirrors shared-libs DTOs
```

## Next steps

1. Add `GET /payments`, `GET /transactions`, `GET /notifications` list endpoints (paginated, filterable) on the backend.
2. Swap the lookup-only pages for real tables backed by those endpoints.
3. Add charts on Overview (Recharts) once aggregate data is available.
4. Introduce API-key management in `auth-service` and build the Settings → API keys table.
5. Add optimistic updates and websocket/SSE live refresh for payment status transitions.
