"use client";

import { Cell, Pie, PieChart, Tooltip } from "recharts";
import { ChartWrapper } from "./chart-wrapper";

type DataPoint = { name: string; value: number };

const COLORS = ["#7c3aed", "#06b6d4", "#22c55e", "#f59e0b", "#f43f5e"];

export function CustomerChart({ data }: { data: DataPoint[] }) {
  return (
    <ChartWrapper height={280}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ChartWrapper>
  );
}
