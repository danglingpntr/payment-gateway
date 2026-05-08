import type {
  AuthTokenRequest,
  AuthTokenResponse,
  NotificationDocument,
  PaymentMethodValidationResponse,
  PaymentRequest,
  PaymentResponse,
  TransactionResponse,
} from "@/types/api";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (authToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${authToken}`);
  }

  const response = await fetch(path, { ...init, headers });
  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await response.json().catch(() => null) : await response.text();

  if (!response.ok) {
    const message =
      (isJson && body && typeof body === "object" && "error" in body && typeof (body as { error: unknown }).error === "string"
        ? (body as { error: string }).error
        : null) ?? `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message, body);
  }

  return body as T;
}

export const api = {
  auth: {
    issueToken(payload: AuthTokenRequest): Promise<AuthTokenResponse> {
      return request<AuthTokenResponse>("/auth/token", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    validate(token: string): Promise<{ valid: boolean }> {
      return request<{ valid: boolean }>(
        `/auth/validate?token=${encodeURIComponent(token)}`,
      );
    },
  },
  payments: {
    create(payload: PaymentRequest, idempotencyKey: string): Promise<PaymentResponse> {
      return request<PaymentResponse>("/payments", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Idempotency-Key": idempotencyKey },
      });
    },
    get(paymentId: string): Promise<PaymentResponse> {
      return request<PaymentResponse>(`/payments/${encodeURIComponent(paymentId)}`);
    },
  },
  paymentMethods: {
    validate(method: string): Promise<PaymentMethodValidationResponse> {
      return request<PaymentMethodValidationResponse>(
        `/payment-methods/validate?method=${encodeURIComponent(method)}`,
      );
    },
  },
  transactions: {
    latestByPayment(paymentId: string): Promise<TransactionResponse | null> {
      return request<TransactionResponse>(
        `/transactions/payment/${encodeURIComponent(paymentId)}`,
      ).catch((error: ApiError) => {
        if (error.status === 404) return null;
        throw error;
      });
    },
    getById(transactionId: string): Promise<TransactionResponse | null> {
      return request<TransactionResponse>(
        `/transactions/${encodeURIComponent(transactionId)}`,
      ).catch((error: ApiError) => {
        if (error.status === 404) return null;
        throw error;
      });
    },
  },
  notifications: {
    latestByPayment(paymentId: string): Promise<NotificationDocument | null> {
      return request<NotificationDocument>(
        `/notifications/payment/${encodeURIComponent(paymentId)}`,
      ).catch((error: ApiError) => {
        if (error.status === 404) return null;
        throw error;
      });
    },
  },
};
