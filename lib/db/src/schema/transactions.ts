import { pgTable, text, integer, serial, numeric, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { subKegiatanTable } from "./sub-kegiatan";
import { predefinedItemsTable } from "./predefined-items";
import { usersTable } from "./users";

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  subKegiatanId: integer("sub_kegiatan_id").notNull().references(() => subKegiatanTable.id),
  predefinedItemId: integer("predefined_item_id").notNull().references(() => predefinedItemsTable.id),
  transactionDate: date("transaction_date").notNull(),
  amount: numeric("amount", { precision: 20, scale: 2 }).notNull(),
  description: text("description"),
  archiveFileName: text("archive_file_name"),
  archiveMimeType: text("archive_mime_type"),
  archiveData: text("archive_data"),
  createdById: integer("created_by_id").references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
