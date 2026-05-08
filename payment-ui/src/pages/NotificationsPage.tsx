import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { FormEvent, useState } from "react";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

export function NotificationsPage(): JSX.Element {
  const [paymentId, setPaymentId] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["notification", submitted],
    queryFn: () => (submitted ? api.notifications.latestByPayment(submitted) : Promise.resolve(null)),
    enabled: Boolean(submitted),
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = paymentId.trim();
    if (trimmed) setSubmitted(trimmed);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Notifications
        </h1>
        <p className="text-sm text-slate-500">
          Look up the latest notification for a given payment.
        </p>
      </div>

      <Card>
        <CardContent>
          <form className="flex gap-2" onSubmit={onSubmit}>
            <Input
              placeholder="payment UUID"
              value={paymentId}
              onChange={(event) => setPaymentId(event.target.value)}
            />
            <Button type="submit" variant="secondary">
              <Search className="h-4 w-4" />
              Look up
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {!submitted ? (
            <div className="text-sm text-slate-500">
              Enter a payment ID to see the latest notification.
            </div>
          ) : query.isLoading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Spinner /> Loading…
            </div>
          ) : query.isError ? (
            <div className="text-sm text-red-600">{(query.error as Error).message}</div>
          ) : !query.data ? (
            <div className="text-sm text-slate-500">No notification found.</div>
          ) : (
            <div className="grid gap-2 text-sm md:grid-cols-2">
              <Row label="Payment ID" value={query.data.paymentId} mono />
              <Row label="Channel" value={query.data.channel} />
              <Row
                label="Status"
                value={<Badge tone={statusTone(query.data.status)}>{query.data.status}</Badge>}
              />
              <Row label="Created" value={formatDateTime(query.data.createdAt)} />
              <div className="md:col-span-2">
                <div className="text-slate-500">Message</div>
                <div>{query.data.message}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}): JSX.Element {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-500">{label}</span>
      <span className={"text-right " + (mono ? "font-mono text-xs" : "")}>{value}</span>
    </div>
  );
}
