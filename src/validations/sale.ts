import { z } from "zod";

export const saleSchema = z.object({
  productName: z.string().min(1, "Product name required"),
  category: z.string().min(1, "Category required"),
  quantity: z.coerce.number().int().min(1),
  amount: z.coerce.number().positive("Amount must be positive"),
  paymentStatus: z.enum(["PAID", "PENDING", "OVERDUE", "PARTIAL"]),
  paymentMethod: z.enum(["CASH", "CARD", "UPI", "BANK_TRANSFER", "CHEQUE", "OTHER"]),
  date: z.coerce.date(),
  customerId: z.string().optional().nullable(),
  customerName: z.string().optional().nullable(),
});

export type SaleInput = z.infer<typeof saleSchema>;
