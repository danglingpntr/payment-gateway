import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";
import { formatDateTime } from "@/lib/utils";

export function SettingsPage(): JSX.Element {
  const { session } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500">Profile, API keys and session info.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm md:grid-cols-2">
          <Row label="Merchant ID" value={session?.merchantId ?? "—"} />
          <Row label="Environment" value="Sandbox" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm md:grid-cols-2">
          <Row label="Token expires" value={formatDateTime(session?.expiresAt)} />
          <Row
            label="Token (truncated)"
            value={session ? `${session.token.slice(0, 12)}…${session.token.slice(-6)}` : "—"}
            mono
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API keys</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-500">
          API-key management is not yet exposed by <code>auth-service</code>. Seeded in Flyway:
          <code className="ml-1 rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">
            merchant_demo / secret_demo
          </code>
          .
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
  value: string;
  mono?: boolean;
}): JSX.Element {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-500">{label}</span>
      <span className={"text-right " + (mono ? "font-mono text-xs" : "")}>{value}</span>
    </div>
  );
}
