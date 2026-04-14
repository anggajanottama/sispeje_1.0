import { pgTable, integer, serial, numeric, timestamp, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { subKegiatanTable } from "./sub-kegiatan";
import { predefinedItemsTable } from "./predefined-items";

export const subKegiatanBudgetsTable = pgTable("sub_kegiatan_budgets", {
  id: serial("id").primaryKey(),
  subKegiatanId: integer("sub_kegiatan_id").notNull().references(() => subKegiatanTable.id, { onDelete: "cascade" }),
  predefinedItemId: integer("predefined_item_id").notNull().references(() => predefinedItemsTable.id),
  pagu: numeric("pagu", { precision: 20, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ({
  uniq: unique().on(table.subKegiatanId, table.predefinedItemId),
}));

export const insertSubKegiatanBudgetSchema = createInsertSchema(subKegiatanBudgetsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSubKegiatanBudget = z.infer<typeof insertSubKegiatanBudgetSchema>;
export type SubKegiatanBudget = typeof subKegiatanBudgetsTable.$inferSelect;
