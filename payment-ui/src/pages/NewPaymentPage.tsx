import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";
import { api, ApiError } from "@/lib/api";
import { generateIdempotencyKey } from "@/lib/utils";

const PAYMENT_METHODS = ["CARD", "UPI", "NET_BANKING", "WALLET"] as const;

const schema = z.object({
  customerId: z.string().min(1, "Customer ID is required"),
  amount: z.coerce
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than zero"),
  currency: z.string().min(1, "Currency is required"),
  paymentMethod: z.enum(PAYMENT_METHODS),
  idempotencyKey: z.string().min(1, "Idempotency key is required"),
});

type FormValues = z.infer<typeof schema>;

export function NewPaymentPage(): JSX.Element {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const defaultKey = useMemo(() => generateIdempotencyKey("ui"), []);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerId: "cust-001",
      amount: 100.5,
      currency: "INR",
      paymentMethod: "CARD",
      idempotencyKey: defaultKey,
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  const paymentMethod = watch("paymentMethod");
  const idempotencyKey = watch("idempotencyKey");

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (!session) throw new Error("Not authenticated");
      const validation = await api.paymentMethods.validate(values.paymentMethod);
      if (!validation.valid) {
        throw new Error(`Unsupported payment method: ${values.paymentMethod}`);
      }
      return api.payments.create(
        {
          merchantId: session.merchantId,
          customerId: values.customerId,
          amount: values.amount,
          currency: values.currency,
          paymentMethod: values.paymentMethod,
        },
        values.idempotencyKey,
      );
    },
    onSuccess: (response) => {
      navigate(`/payments/${response.paymentId}`, {
        state: { justCreated: true, message: response.message, status: response.status },
      });
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setServerError(error.message);
      } else if (error instanceof Error) {
        setServerError(error.message);
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    mutation.mutate(values);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          New payment
        </h1>
        <p className="text-sm text-slate-500">
          Creates a payment via <code className="text-xs">POST /payments</code> using the
          idempotency key below.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-5 md:grid-cols-2" onSubmit={onSubmit} noValidate>
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Customer ID
              </label>
              <Input invalid={Boolean(errors.customerId)} {...register("customerId")} />
              {errors.customerId && (
                <p className="mt-1 text-xs text-red-600">{errors.customerId.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Amount
              </label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                invalid={Boolean(errors.amount)}
                {...register("amount")}
              />
              {errors.amount && (
                <p className="mt-1 text-xs text-red-600">{errors.amount.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Currency
              </label>
              <Input invalid={Boolean(errors.currency)} {...register("currency")} />
              {errors.currency && (
                <p className="mt-1 text-xs text-red-600">{errors.currency.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Payment method
              </label>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setValue("paymentMethod", method, { shouldDirty: true })}
                    className={
                      "rounded-lg border px-3 py-1.5 text-sm transition-colors " +
                      (paymentMethod === method
                        ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-600/20 dark:text-brand-200"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800")
                    }
                  >
                    {method.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Idempotency key
              </label>
              <div className="flex gap-2">
                <Input
                  className="font-mono text-xs"
                  invalid={Boolean(errors.idempotencyKey)}
                  {...register("idempotencyKey")}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setValue("idempotencyKey", generateIdempotencyKey("ui"), {
                      shouldDirty: true,
                    })
                  }
                  aria-label="Regenerate key"
                >
                  <RefreshCw className="h-4 w-4" />
                  Regenerate
                </Button>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Value sent as the <code>Idempotency-Key</code> header. Reusing it returns the
                original payment as <code>DUPLICATE</code>. Current: <code>{idempotencyKey}</code>
              </p>
            </div>

            {serverError && (
              <div className="md:col-span-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
                {serverError}
              </div>
            )}

            <div className="md:col-span-2 flex justify-end gap-2">
              <Button variant="secondary" type="button" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" loading={mutation.isPending}>
                Submit payment
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
