import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().min(1, "Name required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().nullable(),
  businessName: z.string().optional().nullable(),
});

export type CustomerInput = z.infer<typeof customerSchema>;
