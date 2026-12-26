import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// PostgreSQL Enums
// ---------------------------------------------------------------------------

export const milkTypeEnum = pgEnum("milk_type", ["cow", "buffalo", "both"]);
export const customerShiftEnum = pgEnum("customer_shift", [
  "morning",
  "evening",
  "both",
]);
export const deliveryShiftEnum = pgEnum("delivery_shift", [
  "morning",
  "evening",
]);
export const deliveryStatusEnum = pgEnum("delivery_status", [
  "delivered",
  "absent",
  "extra",
]);
export const paymentModeEnum = pgEnum("payment_mode", ["cash", "upi"]);

// ---------------------------------------------------------------------------
// Better Auth Core Tables + Milkman Profile Extensions
// ---------------------------------------------------------------------------

export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),

    // Doodhwala (Milkman) profile & pricing defaults
    businessName: text("business_name"),
    phone: varchar("phone", { length: 15 }),
    upiId: text("upi_id"),
    defaultCowRate: numeric("default_cow_rate", { precision: 8, scale: 2 })
      .notNull()
      .default("60.00"),
    defaultBuffaloRate: numeric("default_buffalo_rate", {
      precision: 8,
      scale: 2,
    })
      .notNull()
      .default("75.00"),
  },
  (table) => [index("user_phone_idx").on(table.phone)]
);

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)]
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("account_user_id_idx").on(table.userId)]
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
);

// ---------------------------------------------------------------------------
// Domain Tables
// ---------------------------------------------------------------------------

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    milkmanId: text("milkman_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: varchar("phone", { length: 10 }).notNull(),
    address: text("address"),
    milkType: milkTypeEnum("milk_type").notNull().default("buffalo"),
    defaultQty: numeric("default_qty", { precision: 5, scale: 2 })
      .notNull()
      .default("1.00"),
    customRate: numeric("custom_rate", { precision: 8, scale: 2 }),
    shift: customerShiftEnum("shift").notNull().default("morning"),
    openingBalance: numeric("opening_balance", { precision: 10, scale: 2 })
      .notNull()
      .default("0.00"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("customers_milkman_id_idx").on(table.milkmanId),
    index("customers_milkman_active_sort_idx").on(
      table.milkmanId,
      table.isActive,
      table.sortOrder
    ),
  ]
);

export const deliveries = pgTable(
  "deliveries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    milkmanId: text("milkman_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    deliveryDate: date("delivery_date", { mode: "string" }).notNull(),
    shift: deliveryShiftEnum("shift").notNull(),
    quantity: numeric("quantity", { precision: 5, scale: 2 })
      .notNull()
      .default("0.00"),
    rateApplied: numeric("rate_applied", { precision: 8, scale: 2 }).notNull(),
    totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
    status: deliveryStatusEnum("status").notNull().default("delivered"),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("deliveries_customer_date_shift_uidx").on(
      table.customerId,
      table.deliveryDate,
      table.shift
    ),
    index("deliveries_milkman_date_idx").on(
      table.milkmanId,
      table.deliveryDate
    ),
  ]
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    milkmanId: text("milkman_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    paymentMode: paymentModeEnum("payment_mode").notNull().default("cash"),
    paymentDate: date("payment_date", { mode: "string" }).notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("payments_milkman_customer_date_idx").on(
      table.milkmanId,
      table.customerId,
      table.paymentDate
    ),
  ]
);

// ---------------------------------------------------------------------------
// Drizzle Relations
// ---------------------------------------------------------------------------

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  customers: many(customers),
  deliveries: many(deliveries),
  payments: many(payments),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  milkman: one(user, {
    fields: [customers.milkmanId],
    references: [user.id],
  }),
  deliveries: many(deliveries),
  payments: many(payments),
}));

export const deliveriesRelations = relations(deliveries, ({ one }) => ({
  milkman: one(user, {
    fields: [deliveries.milkmanId],
    references: [user.id],
  }),
  customer: one(customers, {
    fields: [deliveries.customerId],
    references: [customers.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  milkman: one(user, {
    fields: [payments.milkmanId],
    references: [user.id],
  }),
  customer: one(customers, {
    fields: [payments.customerId],
    references: [customers.id],
  }),
}));

// ---------------------------------------------------------------------------
// Exported Inferred Types
// ---------------------------------------------------------------------------

export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;

export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;

export type Delivery = typeof deliveries.$inferSelect;
export type NewDelivery = typeof deliveries.$inferInsert;

export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
