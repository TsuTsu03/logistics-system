import { AppShell } from "@/components/layout/app-shell";
import { getOrg, getProfile } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Info } from "lucide-react";

// The demo data changes at runtime, so no page may keep a copy from the build.
export const dynamic = "force-dynamic";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const org = getOrg();
  const profile = getProfile();
  const demo = !isSupabaseConfigured();

  return (
    <AppShell orgName={org.name} profileName={profile.full_name} profileRole={profile.role}>
      {demo && (
        <div className="mb-5 flex items-start gap-2 rounded-lg border border-info/30 bg-info/5 px-4 py-2.5 text-sm text-info">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            <span className="font-semibold">Demo mode</span> — you&rsquo;re viewing sample in-memory data.
            Add your Supabase keys to <code className="font-mono">.env.local</code> to connect a live
            database. You can <span className="font-medium">Reset demo</span> anytime.
          </p>
        </div>
      )}
      {children}
    </AppShell>
  );
}
