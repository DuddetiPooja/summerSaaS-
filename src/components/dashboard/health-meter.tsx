"use client";

import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { HealthStatus } from "@/generated/prisma";

const statusColors: Record<string, string> = {
  EXCELLENT: "bg-green-500/20 text-green-400",
  HEALTHY: "bg-emerald-500/20 text-emerald-400",
  RISKY: "bg-amber-500/20 text-amber-400",
  CRITICAL: "bg-red-500/20 text-red-400",
};

export function HealthMeter({
  score,
  status,
  recommendations,
}: {
  score: number;
  status: HealthStatus | string;
  recommendations?: string | null;
}) {
  return (
    <motion.div className="glass-card p-6" layout>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Business Health</h3>
        <Badge className={statusColors[status] || statusColors.RISKY}>{status}</Badge>
      </div>
      <div className="mt-6 flex items-end gap-4">
        <span className="text-5xl font-bold neon-text">{Math.round(score)}</span>
        <span className="mb-2 text-muted">/ 100</span>
      </div>
      <Progress value={score} className="mt-4 h-4" />
      {recommendations && (
        <p className="mt-4 text-sm text-muted leading-relaxed">{recommendations}</p>
      )}
    </motion.div>
  );
}
