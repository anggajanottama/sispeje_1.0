import { createHash } from "crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { pgTable, text, serial, boolean, timestamp, integer, numeric } from "drizzle-orm/pg-core";

function hashPassword(password: string): string {
  return createHash("sha256").update(password + "si-aparat-salt").digest("hex");
}

const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql);

const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: ["admin", "operator"] }).notNull().default("operator"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

const fiscalYearsTable = pgTable("fiscal_years", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull().unique(),
  label: text("label").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

const subKegiatanTable = pgTable("sub_kegiatan", {
  id: serial("id").primaryKey(),
  fiscalYearId: integer("fiscal_year_id").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  pagu: numeric("pagu", { precision: 18, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

const predefinedItemsTable = pgTable("predefined_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  subKegiatanId: integer("sub_kegiatan_id").notNull(),
  predefinedItemId: integer("predefined_item_id").notNull(),
  createdBy: integer("created_by").notNull(),
  transactionDate: text("transaction_date").notNull(),
  amount: numeric("amount", { precision: 18, scale: 2 }).notNull(),
  description: text("description"),
  archiveFileName: text("archive_file_name"),
  archiveMimeType: text("archive_mime_type"),
  archiveData: text("archive_data"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

async function seed() {
  console.log("Seeding database...");

  // Users
  try {
    await db.insert(usersTable).values([
      {
        username: "admin",
        passwordHash: hashPassword("admin123"),
        fullName: "Administrator",
        role: "admin",
        isActive: true,
      },
      {
        username: "operator1",
        passwordHash: hashPassword("operator123"),
        fullName: "Operator Satu",
        role: "operator",
        isActive: true,
      },
    ]).onConflictDoNothing();
    console.log("Users seeded");
  } catch (e) { console.log("Users skip:", e); }

  // Fiscal years
  let fiscalYearId: number;
  try {
    const [fy] = await db.insert(fiscalYearsTable).values({
      year: 2025,
      label: "TA 2025",
      isActive: true,
    }).onConflictDoNothing().returning({ id: fiscalYearsTable.id });
    fiscalYearId = fy?.id ?? 1;
    console.log("Fiscal year seeded, id:", fiscalYearId);
  } catch (e) {
    console.log("Fiscal year exists");
    const rows = await db.select({ id: fiscalYearsTable.id }).from(fiscalYearsTable);
    fiscalYearId = rows[0]?.id ?? 1;
  }

  // Sub kegiatan
  let skIds: number[] = [];
  try {
    const sks = await db.insert(subKegiatanTable).values([
      { fiscalYearId, code: "1.05.02.2.001", name: "Pengadaan Sarana dan Prasarana", pagu: "250000000", description: "Pengadaan ATK dan perlengkapan kantor" },
      { fiscalYearId, code: "1.05.02.2.002", name: "Peningkatan Kompetensi ASN", pagu: "350000000", description: "Diklat, bimtek, dan pelatihan aparatur" },
      { fiscalYearId, code: "1.05.02.2.003", name: "Pengelolaan Kepegawaian", pagu: "180000000", description: "Administrasi kepegawaian" },
      { fiscalYearId, code: "1.05.02.2.004", name: "Koordinasi dan Sinkronisasi", pagu: "120000000", description: "Rapat koordinasi dan sinkronisasi program" },
    ]).onConflictDoNothing().returning({ id: subKegiatanTable.id });
    skIds = sks.map(s => s.id);
    console.log("Sub kegiatan seeded");
  } catch (e) {
    console.log("Sub kegiatan may exist");
    const rows = await db.select({ id: subKegiatanTable.id }).from(subKegiatanTable);
    skIds = rows.map(r => r.id);
  }

  // Predefined items
  let itemIds: number[] = [];
  try {
    const items = await db.insert(predefinedItemsTable).values([
      { name: "Honorarium Narasumber", category: "Honorarium", description: "Honor untuk narasumber kegiatan" },
      { name: "Honorarium Panitia", category: "Honorarium", description: "Honor untuk panitia kegiatan" },
      { name: "Belanja ATK", category: "Barang", description: "Alat tulis kantor" },
      { name: "Belanja Konsumsi Rapat", category: "Konsumsi", description: "Konsumsi rapat dan pertemuan" },
      { name: "Belanja Perjalanan Dinas Dalam Daerah", category: "Perjalanan Dinas", description: "Perjalanan dinas dalam kabupaten" },
      { name: "Belanja Perjalanan Dinas Luar Daerah", category: "Perjalanan Dinas", description: "Perjalanan dinas ke luar kabupaten" },
      { name: "Belanja Jasa Percetakan", category: "Jasa", description: "Cetak dan penggandaan" },
      { name: "Belanja Jasa Sewa", category: "Jasa", description: "Sewa tempat, kendaraan, dll" },
      { name: "Belanja Dokumentasi dan Publikasi", category: "Barang", description: "Foto, video, dan publikasi" },
      { name: "Belanja Dekorasi dan Keamanan", category: "Jasa", description: "Dekorasi ruangan dan keamanan" },
    ]).onConflictDoNothing().returning({ id: predefinedItemsTable.id });
    itemIds = items.map(i => i.id);
    console.log("Predefined items seeded");
  } catch (e) {
    console.log("Predefined items may exist");
    const rows = await db.select({ id: predefinedItemsTable.id }).from(predefinedItemsTable);
    itemIds = rows.map(r => r.id);
  }

  // Seed some sample transactions if we have data
  if (skIds.length > 0 && itemIds.length > 0) {
    const [adminUser] = await db.select({ id: usersTable.id }).from(usersTable);
    if (adminUser) {
      try {
        await db.insert(transactionsTable).values([
          { subKegiatanId: skIds[0], predefinedItemId: itemIds[0], createdBy: adminUser.id, transactionDate: "2025-02-15", amount: "5500000", description: "Honorarium narasumber Bimtek ASN" },
          { subKegiatanId: skIds[0], predefinedItemId: itemIds[2], createdBy: adminUser.id, transactionDate: "2025-02-20", amount: "2750000", description: "ATK pelaksanaan kegiatan" },
          { subKegiatanId: skIds[1], predefinedItemId: itemIds[0], createdBy: adminUser.id, transactionDate: "2025-03-05", amount: "8500000", description: "Honorarium narasumber diklat kepemimpinan" },
          { subKegiatanId: skIds[1], predefinedItemId: itemIds[3], createdBy: adminUser.id, transactionDate: "2025-03-10", amount: "4200000", description: "Konsumsi peserta diklat" },
          { subKegiatanId: skIds[1], predefinedItemId: itemIds[4], createdBy: adminUser.id, transactionDate: "2025-03-15", amount: "3600000", description: "Perjalanan dinas monitoring diklat" },
          { subKegiatanId: skIds[2], predefinedItemId: itemIds[2], createdBy: adminUser.id, transactionDate: "2025-04-01", amount: "1850000", description: "ATK pengelolaan berkas kepegawaian" },
          { subKegiatanId: skIds[2], predefinedItemId: itemIds[6], createdBy: adminUser.id, transactionDate: "2025-04-05", amount: "3200000", description: "Cetak formulir dan berkas kepegawaian" },
          { subKegiatanId: skIds[3], predefinedItemId: itemIds[3], createdBy: adminUser.id, transactionDate: "2025-04-10", amount: "2100000", description: "Konsumsi rapat koordinasi lintas OPD" },
        ]).onConflictDoNothing();
        console.log("Transactions seeded");
      } catch (e) { console.log("Transactions may exist:", e); }
    }
  }

  console.log("Seeding complete!");
  await sql.end();
}

seed().catch(console.error);
