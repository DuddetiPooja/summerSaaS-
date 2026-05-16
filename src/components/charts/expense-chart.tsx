"use client";

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartWrapper } from "./chart-wrapper";
import { chartCurrencyFormatter } from "@/lib/utils";

type DataPoint = { category: string; amount: number };

export function ExpenseChart({ data }: { data: DataPoint[] }) {
  return (
    <ChartWrapper>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.15)" />
        <XAxis dataKey="category" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
        <Tooltip formatter={chartCurrencyFormatter} />
        <Bar dataKey="amount" fill="#06b6d4" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartWrapper>
  );
}
