"use client";

import { ResponsiveContainer } from "recharts";

export function ChartWrapper({
  children,
  height = 300,
}: {
  children: React.ReactElement;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      {children}
    </ResponsiveContainer>
  );
}
