import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { formatDateTime, shortId } from "@/lib/utils";

export function PaymentDetailPage(): JSX.Element {
  const { paymentId = "" } = useParams();
  const location = useLocation();
  const justCreated = (location.state as { justCreated?: boolean } | null)?.justCreated;
  const createdMessage = (location.state as { message?: string } | null)?.message;

  const paymentQuery = useQuery({
    queryKey: ["payment", paymentId],
    queryFn: () => api.payments.get(paymentId),
    enabled: Boolean(paymentId),
  });

  const transactionQuery = useQuery({
    queryKey: ["transaction-by-payment", paymentId],
    queryFn: () => api.transactions.latestByPayment(paymentId),
    enabled: Boolean(paymentId),
  });

  const notificationQuery = useQuery({
    queryKey: ["notification-by-payment", paymentId],
    queryFn: () => api.notifications.latestByPayment(paymentId),
    enabled: Boolean(paymentId),
  });

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/payments"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back to payments
        </Link>
      </div>

      {justCreated && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-300">
          Payment created. {createdMessage}
        </div>
      )}

      {paymentQuery.isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Loading payment…
        </div>
      ) : paymentQuery.isError ? (
        <Card>
          <CardContent className="text-sm text-red-600">
            Could not load payment. {(paymentQuery.error as Error).message}
          </CardContent>
        </Card>
      ) : (
        paymentQuery.data && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">Payment ID</div>
                <div className="font-mono text-lg text-slate-900 dark:text-slate-100">
                  {paymentQuery.data.paymentId}
                </div>
              </div>
              <Badge tone={statusTone(paymentQuery.data.status)}>
                {paymentQuery.data.status}
              </Badge>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Response</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 text-sm md:grid-cols-2">
                <DetailRow label="Payment ID" value={paymentQuery.data.paymentId} mono />
                <DetailRow label="Status" value={paymentQuery.data.status} />
                <DetailRow label="Retry strategy" value={paymentQuery.data.retryStrategy} />
                <DetailRow label="Message" value={paymentQuery.data.message} />
              </CardContent>
            </Card>
          </>
        )
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Latest transaction</CardTitle>
          </CardHeader>
          <CardContent>
            {transactionQuery.isLoading ? (
              <Spinner />
            ) : transactionQuery.data ? (
              <div className="space-y-2 text-sm">
                <DetailRow
                  label="Transaction ID"
                  value={shortId(transactionQuery.data.transactionId, 10, 6)}
                  mono
                />
                <DetailRow label="Status" value={transactionQuery.data.status} />
                <DetailRow
                  label="Created"
                  value={formatDateTime(transactionQuery.data.createdAt)}
                />
              </div>
            ) : (
              <EmptyNote text="No transaction yet. It appears once the payment event is consumed by transaction-management-service." />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latest notification</CardTitle>
          </CardHeader>
          <CardContent>
            {notificationQuery.isLoading ? (
              <Spinner />
            ) : notificationQuery.data ? (
              <div className="space-y-2 text-sm">
                <DetailRow label="Channel" value={notificationQuery.data.channel} />
                <DetailRow label="Status" value={notificationQuery.data.status} />
                <DetailRow label="Message" value={notificationQuery.data.message} />
                <DetailRow
                  label="Created"
                  value={formatDateTime(notificationQuery.data.createdAt)}
                />
              </div>
            ) : (
              <EmptyNote text="No notification yet. It appears once notification-service consumes the payment event." />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string | number | undefined | null;
  mono?: boolean;
}): JSX.Element {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-500">{label}</span>
      <span
        className={
          "text-right text-slate-900 dark:text-slate-100 " + (mono ? "font-mono text-xs" : "")
        }
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

function EmptyNote({ text }: { text: string }): JSX.Element {
  return <div className="text-sm text-slate-500">{text}</div>;
}
