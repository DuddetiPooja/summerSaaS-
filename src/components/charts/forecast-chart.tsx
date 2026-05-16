"use client";

import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartWrapper } from "./chart-wrapper";
import { formatCurrency } from "@/lib/utils";

type DataPoint = { period: string; predictedValue: number; confidence: number };

export function ForecastChart({ data }: { data: DataPoint[] }) {
  return (
    <ChartWrapper>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,58,237,0.15)" />
        <XAxis dataKey="period" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
        <Tooltip
          formatter={(v, _n, item) => [
            formatCurrency(Number(v) || 0),
            `Confidence: ${(((item?.payload as DataPoint)?.confidence ?? 0) * 100).toFixed(0)}%`,
          ]}
        />
        <Area type="monotone" dataKey="predictedValue" stroke="#06b6d4" fill="url(#forecastGrad)" strokeWidth={2} />
      </AreaChart>
    </ChartWrapper>
  );
}
