import { pgTable, text, integer, serial, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { fiscalYearsTable } from "./fiscal-years";

export const subKegiatanTable = pgTable("sub_kegiatan", {
  id: serial("id").primaryKey(),
  fiscalYearId: integer("fiscal_year_id").notNull().references(() => fiscalYearsTable.id),
  code: text("code").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  pagu: numeric("pagu", { precision: 20, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSubKegiatanSchema = createInsertSchema(subKegiatanTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSubKegiatan = z.infer<typeof insertSubKegiatanSchema>;
export type SubKegiatan = typeof subKegiatanTable.$inferSelect;
