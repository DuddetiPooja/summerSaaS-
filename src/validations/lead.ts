import { z } from "zod";

export const leadSchema = z.object({
  name: z.string().min(1, "Name required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  value: z.coerce.number().min(0).default(0),
  stage: z.enum(["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST"]),
  notes: z.string().optional().nullable(),
  reminderAt: z.coerce.date().optional().nullable(),
});

export type LeadInput = z.infer<typeof leadSchema>;
