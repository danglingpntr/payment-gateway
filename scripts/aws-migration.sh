#!/bin/bash

#############################################
# AWS ECR Migration Script
# Tags and pushes existing Docker images to ECR
#############################################

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to log messages
log() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

# Get AWS account and region
log "Fetching AWS account ID..."
ACCOUNT=$(aws sts get-caller-identity --query Account --output text) || error "Failed to get AWS account ID. Ensure AWS CLI is configured."
log "AWS Account: $ACCOUNT"

log "Fetching AWS region..."
REGION=$(aws configure get region || echo us-east-1)
log "AWS Region: $REGION"

# ECR Registry URL
ECR_REGISTRY="$ACCOUNT.dkr.ecr.$REGION.amazonaws.com"
log "ECR Registry: $ECR_REGISTRY"

# Define all services — local image name → ECR repo name
SERVICES=(
    "payment-gateway/api-gateway-service:api-gateway-service"
    "payment-gateway/auth-service:auth-service"
    "payment-gateway/payment-processing-service:payment-processing-service"
    "payment-gateway/payment-method-service:payment-method-service"
    "payment-gateway/transaction-management-service:transaction-management-service"
    "payment-gateway/notification-service:notification-service"
    "payment-gateway/settlement-service:settlement-service"
    "payment-gateway/payment-ui:payment-ui"
)

# Step 1: Verify ECR repositories exist
log "\n========== STEP 1: Verifying ECR Repositories =========="
for entry in "${SERVICES[@]}"; do
    repo="${entry#*:}"
    if aws ecr describe-repositories --repository-names "$repo" --region "$REGION" >/dev/null 2>&1; then
        log "✓ ECR repo exists: $repo"
    else
        log "Creating ECR repository: $repo"
        if aws ecr create-repository \
            --repository-name "$repo" \
            --image-scanning-configuration scanOnPush=true \
            --region "$REGION" >/dev/null 2>&1; then
            log "✓ Created: $repo"
        else
            warning "Could not create repository $repo"
        fi
    fi
done

# Step 2: Authenticate Docker to ECR
log "\n========== STEP 2: Authenticating Docker to ECR =========="
log "Getting ECR login token..."
if aws ecr get-login-password --region "$REGION" | \
    docker login --username AWS --password-stdin "$ECR_REGISTRY" 2>/dev/null; then
    log "✓ Docker authenticated to ECR"
else
    error "Failed to authenticate Docker to ECR. Check IAM permissions."
fi

# Step 3: Tag and push existing images
log "\n========== STEP 3: Tagging and Pushing Docker Images =========="

FAILED=()
SUCCESS=()

for entry in "${SERVICES[@]}"; do
    LOCAL_IMAGE="${entry%%:*}:latest"
    ECR_REPO="${entry#*:}"
    ECR_IMAGE="$ECR_REGISTRY/$ECR_REPO:latest"

    log "\n--- $ECR_REPO ---"

    # Check if image exists locally
    if ! docker image inspect "$LOCAL_IMAGE" >/dev/null 2>&1; then
        warning "Local image $LOCAL_IMAGE not found — skipping"
        FAILED+=("$ECR_REPO")
        continue
    fi
    log "✓ Found local image: $LOCAL_IMAGE"

    # Tag for ECR
    if docker tag "$LOCAL_IMAGE" "$ECR_IMAGE"; then
        log "✓ Tagged: $ECR_IMAGE"
    else
        warning "Failed to tag $ECR_REPO"
        FAILED+=("$ECR_REPO")
        continue
    fi

    # Push to ECR
    if docker push "$ECR_IMAGE"; then
        log "✓ Pushed to ECR: $ECR_IMAGE"
        SUCCESS+=("$ECR_REPO")
    else
        warning "Failed to push $ECR_REPO"
        FAILED+=("$ECR_REPO")
    fi
done

# Summary
log "\n========== MIGRATION SUMMARY =========="
log "Successfully pushed: ${#SUCCESS[@]} / ${#SERVICES[@]} services"
for service in "${SUCCESS[@]}"; do
    log "  ✓ $service"
done

if [ ${#FAILED[@]} -gt 0 ]; then
    warning "Failed: ${#FAILED[@]} services"
    for service in "${FAILED[@]}"; do
        warning "  ✗ $service"
    done
    exit 1
fi

log "\n${GREEN}========== ECR PUSH COMPLETE ===========${NC}"
log "All images pushed to: $ECR_REGISTRY"
log "Next step: Create EKS cluster with scripts/eks-setup.sh"
