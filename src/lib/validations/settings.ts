import { z } from "zod";
import { indianPhoneRegex } from "@/lib/validations/auth";

const upiRegex = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/;

const rateSchema = z.coerce
  .number({ message: "Enter a valid rate" })
  .min(1, "Rate must be at least ₹1")
  .max(1000, "Rate cannot exceed ₹1,000");

export const settingsSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name is too long"),
  phone: z
    .string()
    .trim()
    .regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number"),
  upiId: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null))
    .refine(
      (val) => val === null || upiRegex.test(val),
      "Enter a valid UPI ID (e.g. name@okaxis)"
    ),
  defaultCowRate: rateSchema,
  defaultBuffaloRate: rateSchema,
});

export type SettingsInput = z.infer<typeof settingsSchema>;
