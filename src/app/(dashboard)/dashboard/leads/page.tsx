import { getLeadsByStage } from "@/actions/leads";
import { LeadKanban } from "@/components/crm/lead-kanban";

export default async function LeadsPage() {
  const grouped = await getLeadsByStage();
  return (
    <div>
      <div>
        <h1 className="text-2xl font-bold">Leads</h1>
        <p className="text-muted">Drag leads across pipeline stages</p>
      </div>
      <LeadKanban initialGrouped={grouped} />
    </div>
  );
}
