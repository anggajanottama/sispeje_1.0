import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const predefinedItemsTable = pgTable("predefined_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  kodeRekening: text("kode_rekening"),
  description: text("description"),
  category: text("category"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPredefinedItemSchema = createInsertSchema(predefinedItemsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPredefinedItem = z.infer<typeof insertPredefinedItemSchema>;
export type PredefinedItem = typeof predefinedItemsTable.$inferSelect;
