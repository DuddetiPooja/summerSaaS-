import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";
import { subDays } from "date-fns";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const CATEGORIES = ["Electronics", "Clothing", "Food", "Services", "Hardware"];
const PRODUCTS = ["Product A", "Product B", "Product C", "Premium Kit", "Basic Pack"];
const EXPENSE_CATS = ["Rent", "Utilities", "Transport", "Marketing", "Supplies", "Salaries"];

async function main() {
  console.log("Seeding BizPulse AI...");

  await prisma.activityLog.deleteMany();
  await prisma.churnPrediction.deleteMany();
  await prisma.simulationHistory.deleteMany();
  await prisma.aIDecision.deleteMany();
  await prisma.aIInsight.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.forecast.deleteMany();
  await prisma.businessHealth.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.product.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  const org = await prisma.organization.create({
    data: {
      businessName: "Demo Retail Store",
      ownerName: "Raj Sharma",
      email: "admin@bizpulse.demo",
      phone: "+91 98765 43210",
      industry: "retail",
    },
  });

  const passwordHash = await bcrypt.hash("demo1234", 12);

  await prisma.user.create({
    data: {
      email: "admin@bizpulse.demo",
      passwordHash,
      name: "Raj Sharma",
      role: "ADMIN",
      organizationId: org.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "staff@bizpulse.demo",
      passwordHash,
      name: "Priya Patel",
      role: "STAFF",
      organizationId: org.id,
    },
  });

  const customers = [];
  for (let i = 1; i <= 50; i++) {
    const c = await prisma.customer.create({
      data: {
        name: `Customer ${i}`,
        email: `customer${i}@demo.com`,
        phone: `+91 90000${String(i).padStart(5, "0")}`,
        businessName: i % 3 === 0 ? `Business ${i}` : null,
        totalPurchases: Math.random() * 50000 + 1000,
        loyaltyScore: Math.random() * 60 + 40,
        lastPurchaseDate: subDays(new Date(), Math.floor(Math.random() * 60)),
        segment: i % 5 === 0 ? "frequent" : i % 7 === 0 ? "at-risk" : "regular",
        organizationId: org.id,
      },
    });
    customers.push(c);
  }

  for (const name of PRODUCTS) {
    const p = await prisma.product.create({
      data: {
        name,
        category: CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)],
        price: Math.random() * 5000 + 500,
        cost: Math.random() * 3000 + 200,
        organizationId: org.id,
      },
    });
    await prisma.inventory.create({
      data: {
        productId: p.id,
        stock: Math.floor(Math.random() * 100) + 5,
        reorderLevel: 15,
        organizationId: org.id,
      },
    });
  }

  for (let day = 0; day < 90; day++) {
    const date = subDays(new Date(), day);
    const salesCount = Math.floor(Math.random() * 5) + 1;
    for (let s = 0; s < salesCount; s++) {
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
      const qty = Math.floor(Math.random() * 5) + 1;
      const amount = Math.random() * 10000 + 500;
      await prisma.sale.create({
        data: {
          productName: product,
          category: CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)],
          quantity: qty,
          amount,
          paymentStatus: Math.random() > 0.2 ? "PAID" : "PENDING",
          paymentMethod: ["CASH", "UPI", "CARD", "BANK_TRANSFER"][
            Math.floor(Math.random() * 4)
          ] as "CASH" | "UPI" | "CARD" | "BANK_TRANSFER",
          date,
          customerId: customer.id,
          customerName: customer.name,
          organizationId: org.id,
        },
      });
    }

    if (day % 2 === 0) {
      await prisma.expense.create({
        data: {
          title: `Expense ${day}`,
          category: EXPENSE_CATS[Math.floor(Math.random() * EXPENSE_CATS.length)],
          amount: Math.random() * 5000 + 200,
          vendor: `Vendor ${Math.floor(Math.random() * 10)}`,
          paymentMethod: "CASH",
          date,
          organizationId: org.id,
        },
      });
    }
  }

  const stages = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST"] as const;
  for (let i = 1; i <= 30; i++) {
    await prisma.lead.create({
      data: {
        name: `Lead ${i}`,
        email: `lead${i}@demo.com`,
        phone: `+91 80000${String(i).padStart(5, "0")}`,
        company: `Company ${i}`,
        value: Math.random() * 100000 + 5000,
        stage: stages[Math.floor(Math.random() * stages.length)],
        score: Math.floor(Math.random() * 50) + 50,
        organizationId: org.id,
      },
    });
  }

  await prisma.aIInsight.createMany({
    data: [
      {
        organizationId: org.id,
        type: "REVENUE",
        title: "Tuesday Revenue Dip",
        body: "Revenue dropped 18% every Tuesday after 4 PM compared to other weekdays.",
        severity: "MEDIUM",
        recommendation: "Increase staffing during Tuesday peak hours and run Tuesday promotions.",
      },
      {
        organizationId: org.id,
        type: "CUSTOMER",
        title: "Product A Retention Gap",
        body: "42% of Product A customers never returned within 60 days.",
        severity: "HIGH",
        recommendation: "Launch a win-back campaign with bundle discounts for Product A buyers.",
      },
      {
        organizationId: org.id,
        type: "EXPENSE",
        title: "Transportation Cost Spike",
        body: "Transportation expenses increased 31% without matching revenue growth.",
        severity: "HIGH",
        recommendation: "Review delivery routes and negotiate with transport vendors.",
      },
    ],
  });

  await prisma.alert.createMany({
    data: [
      {
        organizationId: org.id,
        title: "Weekly Sales Drop",
        message: "Sales dropped 12% compared to last week.",
        severity: "HIGH",
        sourceType: "sales",
      },
      {
        organizationId: org.id,
        title: "Low Stock Warning",
        message: "Product C stock is below reorder level.",
        severity: "MEDIUM",
        sourceType: "inventory",
      },
    ],
  });

  await prisma.businessHealth.create({
    data: {
      organizationId: org.id,
      score: 72,
      status: "HEALTHY",
      factors: {
        revenueGrowth: 8.5,
        retentionRate: 62,
        expenseRatio: 68,
        leadConversion: 24,
        profitTrend: 15,
      },
      recommendations: "Focus on Tuesday sales recovery and customer retention for Product A.",
    },
  });

  console.log("Seed complete!");
  console.log("Admin: admin@bizpulse.demo / demo1234");
  console.log("Staff: staff@bizpulse.demo / demo1234");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
