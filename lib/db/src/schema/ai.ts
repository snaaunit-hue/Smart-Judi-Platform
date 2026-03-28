import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const aiLogsTable = pgTable("ai_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  queryType: text("query_type"),
  sources: text("sources"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAiLogSchema = createInsertSchema(aiLogsTable).omit({ id: true, createdAt: true });
export type AiLog = typeof aiLogsTable.$inferSelect;
export type InsertAiLog = z.infer<typeof insertAiLogSchema>;
