import { pgTable, serial, text, integer, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { governoratesTable, districtsTable } from "./governorates";

export const propertyTypeEnum = pgEnum("property_type", ["land", "building", "apartment", "shop", "farm"]);
export const transactionTypeEnum = pgEnum("transaction_type", ["sale", "purchase", "endowment", "inheritance"]);

export const realEstateTable = pgTable("real_estate", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  propertyTitle: text("property_title").notNull(),
  propertyType: propertyTypeEnum("property_type").notNull(),
  location: text("location").notNull(),
  governorateId: integer("governorate_id").references(() => governoratesTable.id),
  districtId: integer("district_id").references(() => districtsTable.id),
  area: numeric("area", { precision: 10, scale: 2 }),
  areaUnit: text("area_unit").default("متر مربع"),
  registrationNumber: text("registration_number"),
  ownerName: text("owner_name"),
  transactionType: transactionTypeEnum("transaction_type"),
  transactionDate: text("transaction_date"),
  price: numeric("price", { precision: 15, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRealEstateSchema = createInsertSchema(realEstateTable).omit({ id: true, createdAt: true });
export type RealEstate = typeof realEstateTable.$inferSelect;
export type InsertRealEstate = z.infer<typeof insertRealEstateSchema>;
