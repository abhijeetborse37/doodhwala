import { z } from "zod";
import { dateStringSchema } from "@/lib/validations/deliveries";

export const paymentModeSchema = z.enum(["cash", "upi"]);

export const recordPaymentSchema = z.object({
  customerId: z.string().uuid("Invalid customer ID"),
  amount: z.coerce
    .number({ message: "Enter a valid amount" })
    .gt(0, "Payment amount must be greater than ₹0")
    .max(1000000, "Amount cannot exceed ₹10,00,000"),
  paymentMode: paymentModeSchema,
  paymentDate: dateStringSchema,
  notes: z
    .string()
    .trim()
    .max(250, "Notes cannot exceed 250 characters")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export const deletePaymentSchema = z.object({
  id: z.string().uuid("Invalid payment ID"),
  customerId: z.string().uuid("Invalid customer ID"),
});

export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
export type DeletePaymentInput = z.infer<typeof deletePaymentSchema>;
