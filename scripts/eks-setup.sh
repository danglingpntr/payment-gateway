#!/bin/bash

#############################################
# EKS Cluster Setup Script
# Creates an EKS cluster for Payment Gateway
#############################################

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()     { echo -e "${GREEN}[INFO]${NC} $1"; }
error()   { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }
warning() { echo -e "${YELLOW}[WARN]${NC} $1"; }

# Cluster configuration
CLUSTER_NAME="payment-gateway-cluster"
DEFAULT_REGION="ap-south-1"
REGION=$(aws configure get region 2>/dev/null || true)
REGION=${REGION:-$DEFAULT_REGION}

# Prefer region from active EKS kube context if available.
# Context format: arn:aws:eks:<region>:<account-id>:cluster/<cluster-name>
ACTIVE_CONTEXT=$(kubectl config current-context 2>/dev/null || true)
if [[ "$ACTIVE_CONTEXT" == arn:aws:eks:*:cluster/* ]]; then
    CONTEXT_REGION=$(echo "$ACTIVE_CONTEXT" | cut -d: -f4)
    CONTEXT_CLUSTER=$(echo "$ACTIVE_CONTEXT" | awk -F'cluster/' '{print $2}')
    if [[ -n "$CONTEXT_REGION" && -n "$CONTEXT_CLUSTER" && "$CONTEXT_CLUSTER" == "$CLUSTER_NAME" ]]; then
        REGION="$CONTEXT_REGION"
    fi
fi
NODE_TYPE="m7i-flex.large"
NODES=2
NODES_MIN=2
NODES_MAX=3
K8S_VERSION="1.32"
NODEGROUP_NAME="payment-nodes"

log "========== EKS CLUSTER SETUP =========="
log "Cluster Name : $CLUSTER_NAME"
log "Region       : $REGION"
log "Node Type    : $NODE_TYPE (2 vCPU, 4 GB RAM each)"
log "Nodes        : $NODES (min=$NODES_MIN, max=$NODES_MAX)"
log "K8s Version  : $K8S_VERSION"
log ""

# ========== PRE-FLIGHT CHECKS ==========
log "========== STEP 1: Pre-flight Checks =========="

# Check AWS CLI
if ! command -v aws &>/dev/null; then
    error "AWS CLI not found. Install it first."
fi
ACCOUNT=$(aws sts get-caller-identity --query Account --output text 2>/dev/null) || error "AWS credentials not configured."
log "✓ AWS CLI configured (Account: $ACCOUNT)"

# Check eksctl
if ! command -v eksctl &>/dev/null; then
    error "eksctl not found. Install with: brew install eksctl"
fi
log "✓ eksctl installed ($(eksctl version))"

# Check kubectl
if ! command -v kubectl &>/dev/null; then
    error "kubectl not found. Install with: brew install kubectl"
fi
log "✓ kubectl installed"

# Check if cluster already exists
if eksctl get cluster --name "$CLUSTER_NAME" --region "$REGION" &>/dev/null; then
    warning "Cluster '$CLUSTER_NAME' already exists!"
    log "To delete and recreate: eksctl delete cluster --name $CLUSTER_NAME --region $REGION"
    log "Updating kubeconfig for existing cluster..."
    aws eks update-kubeconfig --name "$CLUSTER_NAME" --region "$REGION"
    kubectl get nodes
    log "✓ Connected to existing cluster"
    exit 0
fi

# ========== CREATE CLUSTER ==========
log "\n========== STEP 2: Creating EKS Cluster =========="
log "This will take approximately 15-20 minutes..."
log "It creates: VPC, subnets, security groups, EKS control plane, and managed node group"
log ""

eksctl create cluster \
    --name "$CLUSTER_NAME" \
    --region "$REGION" \
    --version "$K8S_VERSION" \
    --nodegroup-name "$NODEGROUP_NAME" \
    --node-type "$NODE_TYPE" \
    --nodes "$NODES" \
    --nodes-min "$NODES_MIN" \
    --nodes-max "$NODES_MAX" \
    --managed

# ========== VERIFY ==========
log "\n========== STEP 3: Verifying Cluster =========="

# Update kubeconfig
log "Updating kubeconfig..."
aws eks update-kubeconfig --name "$CLUSTER_NAME" --region "$REGION"
log "✓ kubeconfig updated"

# Check nodes
log "Checking nodes..."
kubectl get nodes -o wide

# Check cluster info
log "\nCluster info:"
kubectl cluster-info

log "\n${GREEN}========== EKS CLUSTER READY ===========${NC}"
log "Cluster: $CLUSTER_NAME"
log "Region:  $REGION"
log "Nodes:   $NODES × $NODE_TYPE"
log ""
log "Next step: Deploy services with scripts/eks-deploy.sh"
