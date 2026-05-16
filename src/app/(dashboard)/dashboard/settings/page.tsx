import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

const stubs = [
  { title: "Team Members", desc: "Invite staff and manage roles", action: "Manage Team" },
  { title: "Billing", desc: "Subscription and invoices", action: "View Billing" },
  { title: "OCR Bill Scanner", desc: "Upload invoices — auto-fill expenses (v2)", action: "Coming Soon" },
  { title: "Voice Sales Entry", desc: "Dictate sales via Web Speech API (v2)", action: "Coming Soon" },
  { title: "PDF Reports", desc: "Export monthly analytics summaries (v2)", action: "Coming Soon" },
  { title: "WhatsApp Alerts", desc: "Twilio daily summaries & risk alerts (v2)", action: "Coming Soon" },
  { title: "Integrations", desc: "Connect Tally, Zoho, WhatsApp", action: "Connect" },
  { title: "Notifications", desc: "Email and SMS alert preferences", action: "Configure" },
];

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted">{session.user.businessName} · {session.user.email}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {stubs.map((s) => (
          <div key={s.title} className="glass-card p-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm text-muted">{s.desc}</p>
            </div>
            <Button variant="outline" size="sm">{s.action}</Button>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">Bonus features — full implementation coming in v2.</p>
    </div>
  );
}
