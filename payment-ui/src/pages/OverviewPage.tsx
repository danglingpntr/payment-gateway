import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";
import { formatDateTime } from "@/lib/utils";

export function OverviewPage(): JSX.Element {
  const { session } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Overview</h1>
          <p className="text-sm text-slate-500">
            Welcome back{session ? `, ${session.merchantId}` : ""}.
          </p>
        </div>
        <Link to="/payments/new">
          <Button>
            <Plus className="h-4 w-4" />
            New payment
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Volume (7d)", value: "—" },
          { label: "Successful", value: "—" },
          { label: "Failed", value: "—" },
          { label: "Avg amount", value: "—" },
        ].map((metric) => (
          <Card key={metric.label}>
            <CardContent>
              <div className="text-xs uppercase tracking-wide text-slate-500">
                {metric.label}
              </div>
              <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                {metric.value}
              </div>
              <div className="mt-1 text-xs text-slate-400">
                Aggregates need a <code>GET /payments</code> list endpoint.
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm md:grid-cols-2">
          <div>
            <div className="text-slate-500">Merchant</div>
            <div className="font-medium">{session?.merchantId ?? "—"}</div>
          </div>
          <div>
            <div className="text-slate-500">Token expires</div>
            <div className="font-medium">{formatDateTime(session?.expiresAt)}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Getting started</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600 dark:text-slate-300">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Create a test payment from{" "}
              <Link to="/payments/new" className="text-brand-600 hover:underline">
                New payment
              </Link>
              . The UI auto-generates an idempotency key.
            </li>
            <li>
              On success you land on the Payment Detail page, which also shows the linked
              transaction and notification produced by the Kafka consumers.
            </li>
            <li>
              Payments, Transactions and Notifications list pages are placeholders until the
              corresponding list endpoints are added to the backend.
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
