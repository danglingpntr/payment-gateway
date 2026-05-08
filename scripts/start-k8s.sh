#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

# -------------------------------------------------------
# 1. Check prerequisites
# -------------------------------------------------------
for cmd in docker kubectl; do
  command -v "$cmd" >/dev/null 2>&1 || { echo "Missing: $cmd"; exit 1; }
done

# Detect or start a local Kubernetes cluster.
if ! kubectl cluster-info >/dev/null 2>&1; then
  echo ""
  echo "No Kubernetes cluster is running."
  echo ""
  echo "Enable Kubernetes in Docker Desktop:"
  echo "  Docker Desktop  ->  Settings  ->  Kubernetes  ->  Enable Kubernetes  ->  Apply & Restart"
  echo ""
  echo "This takes 2-3 minutes the first time. Re-run this script after the cluster is ready."
  exit 1
fi

echo "== Kubernetes cluster is reachable =="
kubectl cluster-info | head -2

# -------------------------------------------------------
# 2. Build Docker images into the local Docker daemon
# -------------------------------------------------------
echo ""
echo "== Building Maven modules =="
mvn clean package -DskipTests -q 2>&1 | tail -5

SERVICES=(
  api-gateway-service
  auth-service
  payment-processing-service
  payment-method-service
  transaction-management-service
  notification-service
  settlement-service
)

echo ""
echo "== Building Docker images =="
for svc in "${SERVICES[@]}"; do
  echo "  Building payment-gateway/$svc:latest ..."
  docker build -t "payment-gateway/$svc:latest" -f "$svc/Dockerfile" . -q
done

echo "  Building payment-gateway/payment-ui:latest ..."
docker build -t "payment-gateway/payment-ui:latest" payment-ui/ -q

# -------------------------------------------------------
# 3. Apply Kubernetes manifests
# -------------------------------------------------------
echo ""
echo "== Applying Kubernetes manifests =="

kubectl apply -f k8s/namespace.yml

echo "  Infrastructure ..."
kubectl apply -f k8s/infra/

echo "  Monitoring ..."
kubectl apply -f k8s/monitoring/

echo "  Services ..."
kubectl apply -f k8s/services/

echo "  HPAs ..."
kubectl apply -f k8s/hpa/

# -------------------------------------------------------
# 4. Wait for infra pods
# -------------------------------------------------------
echo ""
echo "== Waiting for infra pods (60s timeout) =="
for pod in auth-db redis zookeeper kafka mongodb; do
  echo -n "  $pod ... "
  kubectl -n payment-gateway wait --for=condition=ready pod -l app="$pod" --timeout=60s 2>/dev/null && echo "ready" || echo "timeout"
done

# -------------------------------------------------------
# 5. Wait for application pods
# -------------------------------------------------------
echo ""
echo "== Waiting for application pods (120s timeout) =="
for svc in "${SERVICES[@]}" payment-ui; do
  APP_LABEL="${svc}"
  if [ "$svc" = "api-gateway-service" ]; then APP_LABEL="api-gateway"; fi
  echo -n "  $APP_LABEL ... "
  kubectl -n payment-gateway wait --for=condition=ready pod -l app="$APP_LABEL" --timeout=120s 2>/dev/null && echo "ready" || echo "timeout"
done

# -------------------------------------------------------
# 6. Install Kubernetes Dashboard
# -------------------------------------------------------
echo ""
echo "== Installing Kubernetes Dashboard =="
kubectl apply -f https://raw.githubusercontent.com/kubernetes/dashboard/v2.7.0/aio/deploy/recommended.yaml 2>/dev/null || echo "(already exists)"

kubectl apply -f k8s/monitoring/kubernetes-dashboard.yml

echo ""
echo "== Generating Dashboard login token =="
DASHBOARD_TOKEN=$(kubectl -n payment-gateway get secret dashboard-admin-token -o jsonpath='{.data.token}' | base64 --decode 2>/dev/null || echo "TOKEN_NOT_YET_READY")
echo ""
echo "  Dashboard token (copy this):"
echo "  $DASHBOARD_TOKEN"

# -------------------------------------------------------
# 7. Print access info
# -------------------------------------------------------
echo ""
echo "=============================================="
echo "  Kubernetes deployment complete"
echo "=============================================="
echo ""
echo "  Namespace:   payment-gateway"
echo ""
echo "  -- Access via kubectl port-forward --"
echo ""
echo "  API Gateway:"
echo "    kubectl -n payment-gateway port-forward svc/api-gateway 8080:8080"
echo "    -> http://localhost:8080"
echo ""
echo "  Payment UI:"
echo "    kubectl -n payment-gateway port-forward svc/payment-ui 8088:80"
echo "    -> http://localhost:8088  (login: merchant_demo / secret_demo)"
echo ""
echo "  Prometheus:"
echo "    kubectl -n payment-gateway port-forward svc/prometheus 9090:9090"
echo "    -> http://localhost:9090"
echo ""
echo "  Kubernetes Dashboard:"
echo "    kubectl proxy"
echo "    -> http://localhost:8001/api/v1/namespaces/kubernetes-dashboard/services/https:kubernetes-dashboard:/proxy/"
echo "    Use the token printed above to log in."
echo ""
echo "  -- Useful commands --"
echo ""
echo "  kubectl -n payment-gateway get pods"
echo "  kubectl -n payment-gateway get svc"
echo "  kubectl -n payment-gateway logs -f deployment/payment-processing-service"
echo "  kubectl -n payment-gateway top pods   # (requires metrics-server)"
echo ""
