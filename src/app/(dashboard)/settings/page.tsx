import { Building2, Database, KeyRound, RotateCcw } from "lucide-react";
import { getOrg, getProfile } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResetDemoButton } from "@/components/layout/reset-demo-button";

export default function SettingsPage() {
  const org = getOrg();
  const profile = getProfile();
  const connected = isSupabaseConfigured();

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Organization profile, database connection, and demo controls." />

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Building2 className="size-4" /> Organization</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <Row label="Name">{org.name}</Row>
          <Row label="Plan"><Badge tone="accent" className="capitalize">{org.plan}</Badge></Row>
          <Row label="Currency">{org.currency} (₱)</Row>
          <Row label="Owner">{profile.full_name} · {profile.role}</Row>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Database className="size-4" /> Database connection</CardTitle>
          <CardDescription>Data layer mode</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <Row label="Status">
            {connected ? <Badge tone="success" dot>Supabase connected</Badge> : <Badge tone="warning" dot>Demo mode (in-memory)</Badge>}
          </Row>
          {!connected && (
            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-4">
              <p className="flex items-center gap-2 font-medium"><KeyRound className="size-4" /> To connect a live Supabase database:</p>
              <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
                <li>Create a project at <span className="font-mono">supabase.com</span></li>
                <li>Run the SQL in <span className="font-mono">supabase/migrations/0001_init.sql</span></li>
                <li>Add to <span className="font-mono">.env.local</span>:</li>
              </ol>
              <pre className="overflow-x-auto rounded bg-card p-3 text-xs">
{`NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...`}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-warning/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><RotateCcw className="size-4 text-warning" /> Demo controls</CardTitle>
          <CardDescription>Reset the sample data to its original state</CardDescription>
        </CardHeader>
        <CardContent>
          <ResetDemoButton />
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-1.5 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}
