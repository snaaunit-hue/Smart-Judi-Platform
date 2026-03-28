import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const lawCategoriesTable = pgTable("law_categories", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  description: text("description"),
});

export const lawsTable = pgTable("laws", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").references(() => lawCategoriesTable.id),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  lawNumber: text("law_number"),
  year: integer("year"),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const chaptersTable = pgTable("chapters", {
  id: serial("id").primaryKey(),
  lawId: integer("law_id").notNull().references(() => lawsTable.id),
  titleAr: text("title_ar").notNull(),
  chapterNumber: integer("chapter_number"),
});

export const sectionsTable = pgTable("sections", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").notNull().references(() => chaptersTable.id),
  titleAr: text("title_ar").notNull(),
  sectionNumber: integer("section_number"),
});

export const articlesTable = pgTable("articles", {
  id: serial("id").primaryKey(),
  lawId: integer("law_id").notNull().references(() => lawsTable.id),
  sectionId: integer("section_id").references(() => sectionsTable.id),
  articleNumber: text("article_number").notNull(),
  contentAr: text("content_ar").notNull(),
  contentEn: text("content_en"),
  tags: text("tags"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLawSchema = createInsertSchema(lawsTable).omit({ id: true, createdAt: true });
export const insertArticleSchema = createInsertSchema(articlesTable).omit({ id: true, createdAt: true });

export type Law = typeof lawsTable.$inferSelect;
export type Article = typeof articlesTable.$inferSelect;
export type InsertLaw = z.infer<typeof insertLawSchema>;
