"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Users, Wallet, Target, Activity } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { HealthStatus } from "@/generated/prisma";

type KPIs = {
  totalRevenue: number;
  netProfit: number;
  monthlyExpenses: number;
  activeCustomers: number;
  totalCustomers: number;
  conversionRate: number;
  healthScore: number;
  healthStatus: HealthStatus | string;
  revenueGrowth: number;
};

const icons = [Wallet, TrendingUp, Activity, Users, Target, Activity];

export function KPIGrid({ kpis }: { kpis: KPIs }) {
  const cards = [
    { label: "Total Revenue", value: formatCurrency(kpis.totalRevenue), sub: formatPercent(kpis.revenueGrowth), icon: icons[0] },
    { label: "Net Profit", value: formatCurrency(kpis.netProfit), sub: kpis.netProfit >= 0 ? "Profitable" : "Loss", icon: icons[1] },
    { label: "Monthly Expenses", value: formatCurrency(kpis.monthlyExpenses), sub: "Last month", icon: icons[2] },
    { label: "Active Customers", value: String(kpis.activeCustomers), sub: `of ${kpis.totalCustomers} total`, icon: icons[3] },
    { label: "Lead Conversion", value: `${kpis.conversionRate.toFixed(1)}%`, sub: "Won vs closed", icon: icons[4] },
    { label: "Health Score", value: `${Math.round(kpis.healthScore)}`, sub: String(kpis.healthStatus), icon: icons[5] },
  ];

  return (
    <motion.div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
    >
      {cards.map((card, i) => {
        const Icon = card.icon;
        const growth = i === 0 && kpis.revenueGrowth < 0;
        return (
          <motion.div
            key={card.label}
            className="glass-card p-4"
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0 },
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">{card.label}</span>
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-xl font-bold">{card.value}</p>
            <p className={`mt-1 flex items-center gap-1 text-xs ${growth ? "text-red-400" : "text-muted"}`}>
              {growth ? <TrendingDown className="h-3 w-3" /> : i === 0 ? <TrendingUp className="h-3 w-3" /> : null}
              {card.sub}
            </p>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
