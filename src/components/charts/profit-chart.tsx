"use client";

import { Line, LineChart, CartesianGrid, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { ChartWrapper } from "./chart-wrapper";
import { chartCurrencyFormatter } from "@/lib/utils";

type DataPoint = { month: string; revenue: number; expenses: number };

export function ProfitChart({ data }: { data: DataPoint[] }) {
  const chartData = data.map((d) => ({
    ...d,
    profit: d.revenue - d.expenses,
  }));

  return (
    <ChartWrapper>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.15)" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
        <Tooltip formatter={chartCurrencyFormatter} />
        <Legend />
        <Line type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="expenses" stroke="#f43f5e" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartWrapper>
  );
}
