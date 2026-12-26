import { z } from "zod";

export const deliveryShiftSchema = z.enum(["morning", "evening"]);
export const deliveryStatusSchema = z.enum(["delivered", "absent", "extra"]);

export const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");

export const upsertDeliverySchema = z.object({
  customerId: z.string().uuid("Invalid customer ID"),
  deliveryDate: dateStringSchema,
  shift: deliveryShiftSchema,
  quantity: z.coerce
    .number({ message: "Invalid quantity" })
    .min(0, "Quantity cannot be negative")
    .max(100, "Quantity cannot exceed 100 L"),
  status: deliveryStatusSchema,
});

export const markAllRemainingSchema = z.object({
  deliveryDate: dateStringSchema,
  shift: deliveryShiftSchema,
});

export type UpsertDeliveryInput = z.infer<typeof upsertDeliverySchema>;
export type MarkAllRemainingInput = z.infer<typeof markAllRemainingSchema>;
