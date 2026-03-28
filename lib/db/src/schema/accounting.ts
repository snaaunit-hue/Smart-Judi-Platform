import { pgTable, serial, text, integer, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { casesTable } from "./cases";
import { usersTable } from "./users";

export const accountingTypeEnum = pgEnum("accounting_type", ["fee", "expense", "payment", "refund"]);

export const accountingTable = pgTable("accounting", {
  id: serial("id").primaryKey(),
  caseId: integer("case_id").notNull().references(() => casesTable.id),
  userId: integer("user_id").references(() => usersTable.id),
  type: accountingTypeEnum("type").notNull(),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("YER"),
  description: text("description").notNull(),
  recordDate: text("record_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAccountingSchema = createInsertSchema(accountingTable).omit({ id: true, createdAt: true });
export type AccountingRecord = typeof accountingTable.$inferSelect;
export type InsertAccounting = z.infer<typeof insertAccountingSchema>;
