import { pgTable, text, integer, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const fiscalYearsTable = pgTable("fiscal_years", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull().unique(),
  label: text("label").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFiscalYearSchema = createInsertSchema(fiscalYearsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFiscalYear = z.infer<typeof insertFiscalYearSchema>;
export type FiscalYear = typeof fiscalYearsTable.$inferSelect;
