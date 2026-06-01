#!/bin/bash

#############################################
# EKS Deploy Script
# Deploys all Payment Gateway services to EKS
#############################################

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

log()     { echo -e "${GREEN}[INFO]${NC} $1"; }
error()   { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }
warning() { echo -e "${YELLOW}[WARN]${NC} $1"; }
header()  { echo -e "\n${CYAN}========== $1 ==========${NC}"; }

# Project paths
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
K8S_DIR="$PROJECT_DIR/k8s"

NAMESPACE="payment-gateway"

# ========== PRE-FLIGHT CHECKS ==========
header "STEP 1: Pre-flight Checks"

if ! command -v kubectl &>/dev/null; then
    error "kubectl not found"
fi

# Verify cluster connection
if ! kubectl cluster-info &>/dev/null; then
    error "Cannot connect to Kubernetes cluster. Is your kubeconfig set up? Run: aws eks update-kubeconfig --name payment-gateway-cluster --region ap-south-2"
fi
log "✓ Connected to cluster"

CURRENT_CONTEXT=$(kubectl config current-context)
log "✓ Context: $CURRENT_CONTEXT"

NODE_COUNT=$(kubectl get nodes --no-headers 2>/dev/null | wc -l | tr -d ' ')
log "✓ Nodes available: $NODE_COUNT"

if [ "$NODE_COUNT" -lt 1 ]; then
    error "No nodes available in the cluster"
fi

# ========== NAMESPACE ==========
header "STEP 2: Creating Namespace"

kubectl apply -f "$K8S_DIR/namespace.yml"
log "✓ Namespace '$NAMESPACE' created"

# ========== INFRASTRUCTURE ==========
header "STEP 3: Deploying Infrastructure"

log "Deploying PostgreSQL (auth-db)..."
kubectl apply -f "$K8S_DIR/infra/postgres-auth.yml"

log "Deploying PostgreSQL (payment-db)..."
kubectl apply -f "$K8S_DIR/infra/postgres-payment.yml"

log "Deploying PostgreSQL (transaction-db)..."
kubectl apply -f "$K8S_DIR/infra/postgres-transaction.yml"

log "Deploying Redis..."
kubectl apply -f "$K8S_DIR/infra/redis.yml"

log "Deploying MongoDB..."
kubectl apply -f "$K8S_DIR/infra/mongodb.yml"

log "Deploying Kafka & Zookeeper..."
kubectl apply -f "$K8S_DIR/infra/kafka.yml"

log "✓ All infrastructure manifests applied"

# Wait for infra to be ready
header "STEP 4: Waiting for Infrastructure Readiness"
log "This may take 2-5 minutes..."

INFRA_PODS=("auth-db" "payment-db" "transaction-db" "redis" "mongodb" "zookeeper" "kafka")
MAX_WAIT=300  # 5 minutes
ELAPSED=0
INTERVAL=10

while true; do
    ALL_READY=true
    STATUS_LINE=""

    for pod in "${INFRA_PODS[@]}"; do
        READY=$(kubectl get pods -n "$NAMESPACE" -l "app=$pod" --no-headers 2>/dev/null | awk '{print $2}' | head -1)
        STATUS=$(kubectl get pods -n "$NAMESPACE" -l "app=$pod" --no-headers 2>/dev/null | awk '{print $3}' | head -1)

        if [[ "$STATUS" == "Running" && "$READY" == "1/1" ]]; then
            STATUS_LINE="$STATUS_LINE  ✓ $pod"
        else
            STATUS_LINE="$STATUS_LINE  ⏳ $pod ($STATUS ${READY:-0/1})"
            ALL_READY=false
        fi
    done

    log "$STATUS_LINE"

    if $ALL_READY; then
        log "✓ All infrastructure pods are ready!"
        break
    fi

    if [ "$ELAPSED" -ge "$MAX_WAIT" ]; then
        warning "Timeout waiting for infra pods. Some may still be starting."
        warning "Check with: kubectl get pods -n $NAMESPACE"
        break
    fi

    sleep "$INTERVAL"
    ELAPSED=$((ELAPSED + INTERVAL))
    log "Waiting... (${ELAPSED}s / ${MAX_WAIT}s)"
done

# ========== APPLICATION SERVICES ==========
header "STEP 5: Deploying Application Services"

log "Deploying API Gateway..."
kubectl apply -f "$K8S_DIR/services/api-gateway.yml"

log "Deploying Auth Service..."
kubectl apply -f "$K8S_DIR/services/auth-service.yml"

log "Deploying Payment Processing Service..."
kubectl apply -f "$K8S_DIR/services/payment-processing-service.yml"

log "Deploying Payment Method Service..."
kubectl apply -f "$K8S_DIR/services/payment-method-service.yml"

log "Deploying Transaction Management Service..."
kubectl apply -f "$K8S_DIR/services/transaction-management-service.yml"

log "Deploying Notification Service..."
kubectl apply -f "$K8S_DIR/services/notification-service.yml"

log "Deploying Settlement Service..."
kubectl apply -f "$K8S_DIR/services/settlement-service.yml"

log "Deploying Payment UI..."
kubectl apply -f "$K8S_DIR/services/payment-ui.yml"

log "✓ All application services deployed"

# ========== MONITORING ==========
header "STEP 6: Deploying Monitoring"

log "Deploying Prometheus config..."
kubectl apply -f "$K8S_DIR/monitoring/prometheus-config.yml"

log "Deploying Prometheus..."
kubectl apply -f "$K8S_DIR/monitoring/prometheus.yml"

log "Deploying Kubernetes Dashboard RBAC..."
kubectl apply -f "$K8S_DIR/monitoring/kubernetes-dashboard.yml"

log "✓ Monitoring deployed"

# ========== HPA ==========
# Skipping HPAs for project deployment (they force minReplicas:2 which
# exhausts node resources). Enable for production use.
# header "STEP 7: Deploying Horizontal Pod Autoscalers"
# for hpa_file in "$K8S_DIR"/hpa/*.yml; do
#     name=$(basename "$hpa_file" .yml)
#     kubectl apply -f "$hpa_file"
#     log "✓ $name"
# done
# log "✓ All HPAs deployed"
log "⏭ Skipping HPAs (not needed for project demo)"

# ========== WAIT FOR SERVICES ==========
header "STEP 8: Waiting for Application Services"
log "This may take 3-5 minutes (Java services need startup time)..."

APP_PODS=("api-gateway" "auth-service" "payment-processing-service" "payment-method-service" "transaction-management-service" "notification-service" "settlement-service" "payment-ui")
MAX_WAIT=600  # 10 minutes for Java apps
ELAPSED=0

while true; do
    ALL_READY=true
    READY_COUNT=0

    for pod in "${APP_PODS[@]}"; do
        STATUS=$(kubectl get pods -n "$NAMESPACE" -l "app=$pod" --no-headers 2>/dev/null | awk '{print $3}' | head -1)
        READY=$(kubectl get pods -n "$NAMESPACE" -l "app=$pod" --no-headers 2>/dev/null | awk '{print $2}' | head -1)

        if [[ "$STATUS" == "Running" && "$READY" == "1/1" ]]; then
            READY_COUNT=$((READY_COUNT + 1))
        else
            ALL_READY=false
        fi
    done

    log "Services ready: $READY_COUNT / ${#APP_PODS[@]}"

    if $ALL_READY; then
        log "✓ All application services are running!"
        break
    fi

    if [ "$ELAPSED" -ge "$MAX_WAIT" ]; then
        warning "Timeout. Some services may still be starting."
        break
    fi

    sleep 15
    ELAPSED=$((ELAPSED + 15))
done

# ========== SUMMARY ==========
header "DEPLOYMENT SUMMARY"

log "\nAll pods:"
kubectl get pods -n "$NAMESPACE" -o wide

log "\nAll services:"
kubectl get svc -n "$NAMESPACE"

# Get LoadBalancer URL
LB_URL=$(kubectl get svc api-gateway -n "$NAMESPACE" -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null || echo "pending")

log "\n${GREEN}========== DEPLOYMENT COMPLETE ===========${NC}"
log "Namespace:        $NAMESPACE"
log "API Gateway URL:  http://$LB_URL:8080"
log ""
log "Useful commands:"
log "  kubectl get pods -n $NAMESPACE              # Check pod status"
log "  kubectl logs -f <pod-name> -n $NAMESPACE    # View pod logs"
log "  kubectl get svc -n $NAMESPACE               # View services & URLs"
log "  kubectl top pods -n $NAMESPACE              # Resource usage"
