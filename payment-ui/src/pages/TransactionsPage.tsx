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

export function TransactionsPage(): JSX.Element {
  const [lookup, setLookup] = useState<{ type: "txn" | "payment"; value: string } | null>(null);
  const [txnInput, setTxnInput] = useState("");
  const [paymentInput, setPaymentInput] = useState("");

  const query = useQuery({
    queryKey: ["transaction-lookup", lookup],
    queryFn: () => {
      if (!lookup) return null;
      return lookup.type === "txn"
        ? api.transactions.getById(lookup.value)
        : api.transactions.latestByPayment(lookup.value);
    },
    enabled: Boolean(lookup),
  });

  const submit = (type: "txn" | "payment") => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = (type === "txn" ? txnInput : paymentInput).trim();
    if (value) setLookup({ type, value });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Transactions
        </h1>
        <p className="text-sm text-slate-500">
          Uses the existing single-record endpoints until a list endpoint is added.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent>
            <h3 className="mb-2 text-sm font-semibold">By transaction ID</h3>
            <form className="flex gap-2" onSubmit={submit("txn")}>
              <Input
                placeholder="txn_..."
                value={txnInput}
                onChange={(event) => setTxnInput(event.target.value)}
              />
              <Button type="submit" variant="secondary">
                <Search className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <h3 className="mb-2 text-sm font-semibold">Latest by payment ID</h3>
            <form className="flex gap-2" onSubmit={submit("payment")}>
              <Input
                placeholder="payment UUID"
                value={paymentInput}
                onChange={(event) => setPaymentInput(event.target.value)}
              />
              <Button type="submit" variant="secondary">
                <Search className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          {!lookup ? (
            <div className="text-sm text-slate-500">Submit a lookup above to see a transaction.</div>
          ) : query.isLoading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Spinner /> Loading…
            </div>
          ) : query.isError ? (
            <div className="text-sm text-red-600">{(query.error as Error).message}</div>
          ) : !query.data ? (
            <div className="text-sm text-slate-500">No transaction found.</div>
          ) : (
            <div className="grid gap-2 text-sm md:grid-cols-2">
              <Row label="Transaction ID" value={query.data.transactionId} mono />
              <Row label="Payment ID" value={query.data.paymentId} mono />
              <Row
                label="Status"
                value={<Badge tone={statusTone(query.data.status)}>{query.data.status}</Badge>}
              />
              <Row label="Created" value={formatDateTime(query.data.createdAt)} />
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
