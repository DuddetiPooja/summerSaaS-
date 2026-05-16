"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { runSimulation } from "@/actions/simulation";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import type { SimulationHistory } from "@/generated/prisma";
import type { SimulationInput, SimulationOutput } from "@/types";
import { format } from "date-fns";

const SLIDERS: { key: keyof SimulationInput; label: string }[] = [
  { key: "marketingBudgetChange", label: "Marketing Budget Change (%)" },
  { key: "priceChange", label: "Price Change (%)" },
  { key: "inventoryChange", label: "Inventory Change (%)" },
  { key: "employeeChange", label: "Employee Change (%)" },
  { key: "operationalCostChange", label: "Operational Cost Change (%)" },
];

export function SimulationsClient({ history }: { history: SimulationHistory[] }) {
  const [inputs, setInputs] = useState<SimulationInput>({
    marketingBudgetChange: 0,
    priceChange: 0,
    inventoryChange: 0,
    employeeChange: 0,
    operationalCostChange: 0,
  });
  const [result, setResult] = useState<{ summary?: string; outputs?: SimulationOutput } | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSlider(key: keyof SimulationInput, value: number) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  function handleRun() {
    startTransition(async () => {
      const res = await runSimulation(inputs);
      if (res.error) toast.error(res.error);
      else {
        toast.success("Simulation complete");
        setResult({ summary: res.summary ?? undefined });
        window.location.reload();
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="glass-card p-6 space-y-5">
        <h3 className="font-semibold">Scenario Inputs</h3>
        {SLIDERS.map(({ key, label }) => (
          <div key={key}>
            <div className="flex justify-between text-sm">
              <Label>{label}</Label>
              <span className="text-primary font-medium">{inputs[key]}%</span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              value={inputs[key]}
              onChange={(e) => handleSlider(key, Number(e.target.value))}
              className="mt-2 w-full accent-primary"
            />
          </div>
        ))}
        <Button variant="gradient" onClick={handleRun} disabled={pending} className="w-full">
          {pending ? "Running..." : "Run Simulation"}
        </Button>
        {result?.summary && (
          <p className="rounded-lg bg-primary/10 p-3 text-sm">{result.summary}</p>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold">History</h3>
        {history.length === 0 ? (
          <p className="text-muted text-sm">No simulations yet.</p>
        ) : (
          history.map((h) => {
            const outputs = h.outputs as SimulationOutput;
            return (
              <article key={h.id} className="glass-card p-4">
                <p className="text-xs text-muted">{format(new Date(h.createdAt), "dd MMM yyyy HH:mm")}</p>
                {h.aiSummary && <p className="mt-2 text-sm">{h.aiSummary}</p>}
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <span>Revenue Δ: {outputs.revenueChangePercent?.toFixed(1)}%</span>
                  <span>Profit Δ: {outputs.profitChangePercent?.toFixed(1)}%</span>
                  <span>Projected: {formatCurrency(outputs.projectedRevenue ?? 0)}</span>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
