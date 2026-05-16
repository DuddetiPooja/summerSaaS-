import { z } from "zod";

export const expenseSchema = z.object({
  title: z.string().min(1, "Title required"),
  category: z.string().min(1, "Category required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  vendor: z.string().optional().nullable(),
  paymentMethod: z.enum(["CASH", "CARD", "UPI", "BANK_TRANSFER", "CHEQUE", "OTHER"]),
  date: z.coerce.date(),
});

export type ExpenseInput = z.infer<typeof expenseSchema>;
