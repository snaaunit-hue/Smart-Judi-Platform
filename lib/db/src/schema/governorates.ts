import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const governoratesTable = pgTable("governorates", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  code: text("code"),
});

export const districtsTable = pgTable("districts", {
  id: serial("id").primaryKey(),
  governorateId: integer("governorate_id").notNull().references(() => governoratesTable.id),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
});

export const insertGovernorateSchema = createInsertSchema(governoratesTable).omit({ id: true });
export const insertDistrictSchema = createInsertSchema(districtsTable).omit({ id: true });
export type InsertGovernorate = z.infer<typeof insertGovernorateSchema>;
export type Governorate = typeof governoratesTable.$inferSelect;
export type District = typeof districtsTable.$inferSelect;
