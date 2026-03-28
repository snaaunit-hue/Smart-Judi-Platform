import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contentTypeEnum = pgEnum("content_type", ["article", "video", "exercise", "mock_trial"]);
export const difficultyEnum = pgEnum("difficulty", ["beginner", "intermediate", "advanced"]);

export const trainingMaterialsTable = pgTable("training_materials", {
  id: serial("id").primaryKey(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en"),
  category: text("category").notNull(),
  contentType: contentTypeEnum("content_type").notNull(),
  content: text("content").notNull(),
  durationMinutes: integer("duration_minutes"),
  difficulty: difficultyEnum("difficulty").default("beginner"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTrainingMaterialSchema = createInsertSchema(trainingMaterialsTable).omit({ id: true, createdAt: true });
export type TrainingMaterial = typeof trainingMaterialsTable.$inferSelect;
export type InsertTrainingMaterial = z.infer<typeof insertTrainingMaterialSchema>;
