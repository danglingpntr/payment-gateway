import { Plus, Search } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export function PaymentsListPage(): JSX.Element {
  const navigate = useNavigate();
  const [paymentId, setPaymentId] = useState("");

  const onLookup = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = paymentId.trim();
    if (trimmed) {
      navigate(`/payments/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Payments
          </h1>
          <p className="text-sm text-slate-500">
            A listing endpoint is not exposed yet; look up a payment by ID below.
          </p>
        </div>
        <Link to="/payments/new">
          <Button>
            <Plus className="h-4 w-4" />
            New payment
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent>
          <form className="flex flex-col gap-3 md:flex-row" onSubmit={onLookup}>
            <Input
              className="md:flex-1"
              placeholder="Enter a payment ID (UUID)"
              value={paymentId}
              onChange={(event) => setPaymentId(event.target.value)}
            />
            <Button type="submit" variant="secondary">
              <Search className="h-4 w-4" />
              Open
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="text-sm text-slate-500">
          <p>
            To ship a real list view, add a paginated{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">
              GET /payments
            </code>{" "}
            endpoint on <code>payment-processing-service</code> (with filters for status,
            merchant, date range), then swap this page for a table backed by TanStack Query.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
