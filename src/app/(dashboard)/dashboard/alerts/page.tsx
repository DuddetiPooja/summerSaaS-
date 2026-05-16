import { getAlerts, markAlertRead } from "@/actions/alerts";
import { Badge } from "@/components/ui/badge";
import { MarkReadButton } from "./mark-read-button";

export default async function AlertsPage() {
  const alerts = await getAlerts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Alerts</h1>
        <p className="text-muted">Anomaly detection and business warnings</p>
      </div>
      <div className="space-y-3">
        {alerts.map((alert) => (
          <article key={alert.id} className={`glass-card p-4 ${!alert.readAt ? "border-primary/40" : ""}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={alert.severity === "CRITICAL" ? "critical" : alert.severity === "HIGH" ? "high" : "medium"}>
                    {alert.severity}
                  </Badge>
                  {!alert.readAt && <span className="text-xs text-primary">Unread</span>}
                </div>
                <h3 className="mt-2 font-semibold">{alert.title}</h3>
                <p className="text-sm text-muted">{alert.message}</p>
                {alert.aiExplanation && <p className="mt-2 text-xs italic text-muted">{alert.aiExplanation}</p>}
              </div>
              {!alert.readAt && <MarkReadButton alertId={alert.id} />}
            </div>
          </article>
        ))}
      </div>
      {alerts.length === 0 && <p className="text-muted">No alerts — your business looks stable.</p>}
    </div>
  );
}
