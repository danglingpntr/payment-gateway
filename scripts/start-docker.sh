#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "== Building all Maven modules (skip tests) =="
mvn clean package -DskipTests -q 2>&1 | tail -5

echo ""
echo "== Starting the full stack via docker compose =="
docker compose up -d --build

echo ""
echo "== Waiting for services to become healthy =="
for i in $(seq 1 60); do
  HEALTHY=$(docker compose ps --format json 2>/dev/null | grep -c '"healthy"' || true)
  TOTAL=$(docker compose ps --format json 2>/dev/null | wc -l | tr -d ' ')
  printf "\r  %s/%s containers healthy (attempt %d/60)" "$HEALTHY" "$TOTAL" "$i"
  if [ "$HEALTHY" -ge 6 ]; then
    echo ""
    break
  fi
  sleep 5
done

echo ""
echo "== Service URLs =="
echo "  API Gateway:       http://localhost:8080"
echo "  Auth Service:      http://localhost:8081"
echo "  Payment Service:   http://localhost:8082"
echo "  Method Service:    http://localhost:8083"
echo "  Transaction Svc:   http://localhost:8084"
echo "  Notification Svc:  http://localhost:8085"
echo "  Settlement Svc:    http://localhost:8086"
echo "  Payment UI:        http://localhost:8088"
echo ""
echo "  Swagger (auth):    http://localhost:8081/swagger-ui.html"
echo "  Swagger (payment): http://localhost:8082/swagger-ui.html"
echo ""
echo "  Default login:     merchant_demo / secret_demo"
echo ""
echo "== Logs =="
echo "  docker compose logs -f"
echo ""
echo "== Stop =="
echo "  docker compose down"
