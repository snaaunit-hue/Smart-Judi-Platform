import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const caseStatusEnum = pgEnum("case_status", ["open", "closed", "pending", "on_hold", "appealed"]);
export const partyRoleEnum = pgEnum("party_role", ["plaintiff", "defendant", "witness", "expert", "other"]);
export const hearingStatusEnum = pgEnum("hearing_status", ["scheduled", "completed", "postponed", "cancelled"]);

export const casesTable = pgTable("cases", {
  id: serial("id").primaryKey(),
  caseNumber: text("case_number").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  caseType: text("case_type").notNull(),
  status: caseStatusEnum("status").notNull().default("pending"),
  court: text("court"),
  courtLevel: text("court_level"),
  lawyerId: integer("lawyer_id").references(() => usersTable.id),
  judgment: text("judgment"),
  judgmentDate: text("judgment_date"),
  filingDate: text("filing_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const partiesTable = pgTable("parties", {
  id: serial("id").primaryKey(),
  caseId: integer("case_id").notNull().references(() => casesTable.id),
  name: text("name").notNull(),
  role: partyRoleEnum("role").notNull(),
  nationalId: text("national_id"),
  phone: text("phone"),
  address: text("address"),
  linkedUserId: integer("linked_user_id").references(() => usersTable.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const hearingsTable = pgTable("hearings", {
  id: serial("id").primaryKey(),
  caseId: integer("case_id").notNull().references(() => casesTable.id),
  scheduledDate: text("scheduled_date").notNull(),
  scheduledDateHijri: text("scheduled_date_hijri"),
  location: text("location"),
  status: hearingStatusEnum("status").notNull().default("scheduled"),
  notes: text("notes"),
  outcome: text("outcome"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCaseSchema = createInsertSchema(casesTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPartySchema = createInsertSchema(partiesTable).omit({ id: true, createdAt: true });
export const insertHearingSchema = createInsertSchema(hearingsTable).omit({ id: true, createdAt: true });

export type InsertCase = z.infer<typeof insertCaseSchema>;
export type Case = typeof casesTable.$inferSelect;
export type Party = typeof partiesTable.$inferSelect;
export type Hearing = typeof hearingsTable.$inferSelect;
