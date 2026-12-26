import { z } from "zod";
import { indianPhoneRegex } from "@/lib/validations/auth";

export const milkTypeSchema = z.enum(["cow", "buffalo", "both"]);
export const customerShiftSchema = z.enum(["morning", "evening", "both"]);

const quantitySchema = z.coerce
  .number({ message: "Enter a valid quantity" })
  .min(0.25, "Minimum quantity is 0.25 L")
  .max(100, "Quantity cannot exceed 100 L");

const optionalRateSchema = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined) return null;
    const str = String(val).trim();
    if (str === "") return null;
    return Number(str);
  })
  .refine(
    (val) => val === null || (Number.isFinite(val) && val >= 1 && val <= 1000),
    "Custom rate must be between ₹1 and ₹1,000"
  );

const openingBalanceSchema = z
  .union([z.string(), z.number(), z.undefined()])
  .transform((val) => {
    if (val === undefined || String(val).trim() === "") return 0;
    return Number(val);
  })
  .refine(
    (val) => Number.isFinite(val) && val >= -500000 && val <= 500000,
    "Enter a valid opening balance"
  );

export const customerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters")
    .max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number"),
  address: z
    .string()
    .trim()
    .max(200, "Address is too long")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  milkType: milkTypeSchema,
  defaultQty: quantitySchema,
  customRate: optionalRateSchema,
  shift: customerShiftSchema,
  openingBalance: openingBalanceSchema,
});

export const updateCustomerSchema = customerFormSchema.extend({
  id: z.string().uuid("Invalid customer ID"),
});

export const toggleCustomerActiveSchema = z.object({
  id: z.string().uuid("Invalid customer ID"),
  isActive: z.boolean(),
});

export const moveCustomerOrderSchema = z.object({
  id: z.string().uuid("Invalid customer ID"),
  direction: z.enum(["up", "down"]),
});

export type CustomerFormInput = z.infer<typeof customerFormSchema>;
