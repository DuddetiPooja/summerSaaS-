import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

export async function computeChurnPredictions(organizationId: string) {
  const customers = await prisma.customer.findMany({
    where: { organizationId },
    include: { sales: { orderBy: { date: "desc" }, take: 10 } },
  });

  const now = new Date();
  await prisma.churnPrediction.deleteMany({ where: { organizationId } });

  const predictions = [];

  for (const customer of customers) {
    const daysSincePurchase = customer.lastPurchaseDate
      ? Math.floor((now.getTime() - customer.lastPurchaseDate.getTime()) / 86400000)
      : 999;

    let score = 0;
    if (daysSincePurchase > 60) score += 40;
    else if (daysSincePurchase > 30) score += 25;
    else if (daysSincePurchase > 14) score += 15;

    if (customer.loyaltyScore < 40) score += 25;
    else if (customer.loyaltyScore < 60) score += 10;

    if (customer.totalPurchases < 5000) score += 10;

    const recentSales = customer.sales.filter((s) => s.date >= subDays(now, 90));
    if (recentSales.length === 0 && customer.sales.length > 0) score += 20;

    score = Math.min(100, score);

    if (score >= 30) {
      const riskLevel =
        score >= 70 ? "HIGH" : score >= 50 ? "MEDIUM" : "LOW";

      const recommendations = [
        daysSincePurchase > 30
          ? "Send personalized re-engagement offer"
          : "Schedule follow-up call",
        customer.loyaltyScore < 50
          ? "Offer loyalty discount program"
          : "Upsell complementary products",
      ];

      const pred = await prisma.churnPrediction.create({
        data: {
          customerId: customer.id,
          organizationId,
          score,
          riskLevel,
          recommendations,
        },
      });
      predictions.push(pred);
    }
  }

  return predictions.sort((a, b) => b.score - a.score);
}
