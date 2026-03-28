import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const contractTypeEnum = pgEnum("contract_type", ["marriage", "divorce", "return", "endowment_waiver", "partnership", "sale", "rental"]);
export const contractStatusEnum = pgEnum("contract_status", ["draft", "active", "completed", "cancelled"]);

export const contractTemplatesTable = pgTable("contract_templates", {
  id: serial("id").primaryKey(),
  type: contractTypeEnum("type").notNull(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  templateContent: text("template_content").notNull(),
  fields: text("fields"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contractsTable = pgTable("contracts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  templateId: integer("template_id").references(() => contractTemplatesTable.id),
  type: text("type").notNull(),
  titleAr: text("title_ar").notNull(),
  content: text("content").notNull(),
  status: contractStatusEnum("status").notNull().default("draft"),
  parties: text("parties"),
  contractDate: text("contract_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertContractSchema = createInsertSchema(contractsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type Contract = typeof contractsTable.$inferSelect;
export type InsertContract = z.infer<typeof insertContractSchema>;
export type ContractTemplate = typeof contractTemplatesTable.$inferSelect;
