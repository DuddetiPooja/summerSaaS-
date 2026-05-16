"use client";

import { useState, useTransition } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { updateLeadStage, createLead, deleteLead } from "@/actions/leads";
import type { Lead, LeadStage } from "@/generated/prisma";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

const STAGES: { id: LeadStage; label: string }[] = [
  { id: "NEW", label: "New" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "QUALIFIED", label: "Qualified" },
  { id: "PROPOSAL", label: "Proposal" },
  { id: "WON", label: "Won" },
  { id: "LOST", label: "Lost" },
];

function LeadCard({ lead, onDelete }: { lead: Lead; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lead.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="glass-card mb-2 cursor-grab p-3 active:cursor-grabbing">
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium text-sm">{lead.name}</p>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onDelete(lead.id)}>
          <Trash2 className="h-3 w-3 text-red-400" />
        </Button>
      </div>
      {lead.company && <p className="text-xs text-muted">{lead.company}</p>}
      <p className="mt-1 text-xs font-semibold text-primary">{formatCurrency(lead.value)}</p>
      <p className="text-[10px] text-muted">Score: {lead.score}</p>
    </div>
  );
}

function KanbanColumn({
  stage,
  label,
  leads,
  onDelete,
}: {
  stage: LeadStage;
  label: string;
  leads: Lead[];
  onDelete: (id: string) => void;
}) {
  return (
    <div className="min-w-[220px] flex-1">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{label}</h3>
        <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs">{leads.length}</span>
      </div>
      <SortableContext items={leads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
        <div className="min-h-[120px] rounded-xl border border-dashed border-card-border p-2">
          {leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} onDelete={onDelete} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

export function LeadKanban({ initialGrouped }: { initialGrouped: Record<LeadStage, Lead[]> }) {
  const [grouped, setGrouped] = useState(initialGrouped);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function findLead(id: string): { lead: Lead; stage: LeadStage } | null {
    for (const stage of STAGES) {
      const lead = grouped[stage.id].find((l) => l.id === id);
      if (lead) return { lead, stage: stage.id };
    }
    return null;
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const found = findLead(String(active.id));
    if (!found) return;

    let targetStage: LeadStage | null = null;
    for (const s of STAGES) {
      if (grouped[s.id].some((l) => l.id === over.id)) {
        targetStage = s.id;
        break;
      }
    }
    if (!targetStage) {
      const stageMatch = STAGES.find((s) => s.id === over.id);
      if (stageMatch) targetStage = stageMatch.id;
    }
    if (!targetStage || targetStage === found.stage) return;

    const lead = found.lead;
    setGrouped((prev) => {
      const next = { ...prev };
      next[found.stage] = next[found.stage].filter((l) => l.id !== lead.id);
      next[targetStage!] = [...next[targetStage!], { ...lead, stage: targetStage! }];
      return next;
    });

    startTransition(async () => {
      const result = await updateLeadStage(lead.id, targetStage!);
      if (!result.success) toast.error("Failed to update stage");
    });
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createLead(formData);
      if (result.error) toast.error(result.error);
      else {
        toast.success("Lead created");
        setOpen(false);
        window.location.reload();
      }
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete lead?")) return;
    startTransition(async () => {
      await deleteLead(id);
      setGrouped((prev) => {
        const next = { ...prev };
        for (const s of STAGES) {
          next[s.id] = next[s.id].filter((l) => l.id !== id);
        }
        return next;
      });
      toast.success("Lead deleted");
    });
  }

  const activeLead = activeId ? findLead(activeId)?.lead : null;

  return (
    <div className="space-y-4">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="gradient">
            <Plus className="h-4 w-4" /> Add Lead
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Lead</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required />
            </div>
            <div>
              <Label htmlFor="company">Company</Label>
              <Input id="company" name="company" />
            </div>
            <div>
              <Label htmlFor="value">Value (₹)</Label>
              <Input id="value" name="value" type="number" defaultValue={0} />
            </div>
            <input type="hidden" name="stage" value="NEW" />
            <Button type="submit" variant="gradient" disabled={pending} className="w-full">Create</Button>
          </form>
        </DialogContent>
      </Dialog>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map(({ id, label }) => (
            <KanbanColumn key={id} stage={id} label={label} leads={grouped[id]} onDelete={handleDelete} />
          ))}
        </div>
        <DragOverlay>
          {activeLead ? (
            <div className="glass-card p-3 shadow-xl">
              <p className="font-medium text-sm">{activeLead.name}</p>
              <p className="text-xs text-primary">{formatCurrency(activeLead.value)}</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
