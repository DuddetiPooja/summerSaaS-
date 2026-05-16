import type { Role, LeadStage, InsightSeverity, AlertSeverity, HealthStatus } from "@/generated/prisma";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  organizationId: string;
  businessName: string;
};

export type BusinessContext = {
  period: string;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  revenueGrowth: number;
  expenseGrowth: number;
  activeCustomers: number;
  retentionRate: number;
  leadConversion: number;
  topProducts: { name: string; revenue: number; count: number }[];
  topCategories: { name: string; amount: number }[];
  monthlyRevenue: { month: string; revenue: number; expenses: number }[];
  expenseByCategory: { category: string; amount: number }[];
  leadsByStage: Record<string, number>;
  inactiveCustomers: number;
  anomalies: string[];
};

export type GeminiInsightResponse = {
  insights: {
    type: string;
    title: string;
    body: string;
    severity: InsightSeverity;
    recommendation: string;
  }[];
  risks: string[];
  opportunities: string[];
  forecastSummary: string;
};

export type GeminiDecisionResponse = {
  decisions: {
    title: string;
    description: string;
    impact: string;
    confidence: number;
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    actions: string[];
  }[];
};

export type HealthFactors = {
  revenueGrowth: number;
  retentionRate: number;
  expenseRatio: number;
  leadConversion: number;
  profitTrend: number;
};

export type SimulationInput = {
  marketingBudgetChange: number;
  priceChange: number;
  inventoryChange: number;
  employeeChange: number;
  operationalCostChange: number;
};

export type SimulationOutput = {
  projectedRevenue: number;
  projectedProfit: number;
  projectedCustomers: number;
  revenueChangePercent: number;
  profitChangePercent: number;
  monthlyProjection: { month: string; revenue: number; profit: number }[];
};

export type BenchmarkComparison = {
  metric: string;
  yourValue: number;
  industryAvg: number;
  unit: string;
  status: "above" | "below" | "equal";
};

export { Role, LeadStage, InsightSeverity, AlertSeverity, HealthStatus };
