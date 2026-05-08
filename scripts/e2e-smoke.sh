#!/usr/bin/env bash
set -euo pipefail

GATEWAY_URL="${GATEWAY_URL:-http://localhost:8080}"
AUTH_URL="${AUTH_URL:-http://localhost:8081}"
PAYMENT_URL="${PAYMENT_URL:-http://localhost:8082}"
METHOD_URL="${METHOD_URL:-http://localhost:8083}"
TXN_URL="${TXN_URL:-http://localhost:8084}"
NOTIFY_URL="${NOTIFY_URL:-http://localhost:8085}"

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "Missing required command: $1"
    exit 1
  }
}

extract_json_field() {
  python3 - "$1" "$2" <<'PY'
import json
import sys
payload = json.loads(sys.argv[1])
field = sys.argv[2]
print(payload.get(field, ""))
PY
}

check_url() {
  local url="$1"
  local name="$2"
  local code
  code=$(curl -s -o /dev/null -w "%{http_code}" "$url" || true)
  if [[ "$code" != "200" ]]; then
    echo "[FAIL] $name not ready at $url (status=$code)"
    exit 1
  fi
  echo "[OK] $name"
}

require_cmd curl
require_cmd python3

echo "== Checking health endpoints =="
check_url "$AUTH_URL/auth/health" "auth-service"
check_url "$METHOD_URL/payment-methods/validate?method=CARD" "payment-method-service"
check_url "$TXN_URL/transactions/health" "transaction-management-service"
check_url "$NOTIFY_URL/notifications/health" "notification-service"

echo "== Checking OpenAPI endpoints =="
check_url "$AUTH_URL/v3/api-docs" "auth-service OpenAPI"
check_url "$PAYMENT_URL/v3/api-docs" "payment-processing-service OpenAPI"
check_url "$METHOD_URL/v3/api-docs" "payment-method-service OpenAPI"
check_url "$TXN_URL/v3/api-docs" "transaction-management-service OpenAPI"
check_url "$NOTIFY_URL/v3/api-docs" "notification-service OpenAPI"

echo "== Running gateway-backed functional smoke =="
TOKEN_RESP=$(curl -s -X POST "$GATEWAY_URL/auth/token" \
  -H "Content-Type: application/json" \
  -d '{"merchantId":"merchant_demo","apiKey":"secret_demo"}')
TOKEN=$(extract_json_field "$TOKEN_RESP" "token")
if [[ -z "$TOKEN" ]]; then
  echo "[FAIL] Could not get token: $TOKEN_RESP"
  exit 1
fi
echo "[OK] Issued token"

IDEMPOTENCY_KEY="smoke-$(date +%s)"
PAYMENT_RESP=$(curl -s -X POST "$GATEWAY_URL/payments" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  -d '{"merchantId":"merchant_demo","customerId":"cust-001","amount":100.50,"currency":"INR","paymentMethod":"CARD"}')
PAYMENT_ID=$(extract_json_field "$PAYMENT_RESP" "paymentId")
if [[ -z "$PAYMENT_ID" ]]; then
  echo "[FAIL] Payment create failed: $PAYMENT_RESP"
  exit 1
fi
echo "[OK] Created payment $PAYMENT_ID"

curl -s "$GATEWAY_URL/payments/$PAYMENT_ID" >/dev/null

echo "[OK] Payment lookup"

TXN_RESP=$(curl -s -X POST "$GATEWAY_URL/transactions" \
  -H "Content-Type: application/json" \
  -d "{\"paymentId\":\"$PAYMENT_ID\",\"status\":\"SUCCESS\",\"amount\":100.50,\"currency\":\"INR\"}")
TXN_ID=$(extract_json_field "$TXN_RESP" "transactionId")
if [[ -z "$TXN_ID" ]]; then
  echo "[FAIL] Transaction create failed: $TXN_RESP"
  exit 1
fi
echo "[OK] Created transaction $TXN_ID"

curl -s "$GATEWAY_URL/transactions/$TXN_ID" >/dev/null
curl -s "$GATEWAY_URL/transactions/payment/$PAYMENT_ID" >/dev/null
echo "[OK] Transaction lookups"

NOTIFY_RESP=$(curl -s -X POST "$GATEWAY_URL/notifications" \
  -H "Content-Type: application/json" \
  -d "{\"paymentId\":\"$PAYMENT_ID\",\"channel\":\"WEBHOOK\",\"message\":\"Smoke notification\"}")
NOTIFY_ID=$(extract_json_field "$NOTIFY_RESP" "id")
if [[ -z "$NOTIFY_ID" ]]; then
  echo "[FAIL] Notification create failed: $NOTIFY_RESP"
  exit 1
fi
curl -s "$GATEWAY_URL/notifications/payment/$PAYMENT_ID" >/dev/null

echo "[PASS] End-to-end smoke test succeeded"

