import { createHash } from "crypto";
import { db } from "./index";
import {
  usersTable,
  fiscalYearsTable,
  subKegiatanTable,
  predefinedItemsTable,
  transactionsTable,
} from "./schema/index";

function hashPassword(password: string): string {
  return createHash("sha256").update(password + "si-aparat-salt").digest("hex");
}

async function seed() {
  console.log("Seeding database...");

  // Users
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

  // Fiscal years
  const [fy] = await db.insert(fiscalYearsTable).values({
    year: 2025,
    label: "TA 2025",
    isActive: true,
  }).onConflictDoNothing().returning({ id: fiscalYearsTable.id });

  const rows = await db.select({ id: fiscalYearsTable.id }).from(fiscalYearsTable);
  const fiscalYearId = fy?.id ?? rows[0]?.id ?? 1;
  console.log("Fiscal year id:", fiscalYearId);

  // Sub kegiatan
  const sks = await db.insert(subKegiatanTable).values([
    { fiscalYearId, code: "1.05.02.2.001", name: "Pengadaan Sarana dan Prasarana", pagu: "250000000", description: "Pengadaan ATK dan perlengkapan kantor" },
    { fiscalYearId, code: "1.05.02.2.002", name: "Peningkatan Kompetensi ASN", pagu: "350000000", description: "Diklat, bimtek, dan pelatihan aparatur" },
    { fiscalYearId, code: "1.05.02.2.003", name: "Pengelolaan Kepegawaian", pagu: "180000000", description: "Administrasi kepegawaian" },
    { fiscalYearId, code: "1.05.02.2.004", name: "Koordinasi dan Sinkronisasi", pagu: "120000000", description: "Rapat koordinasi dan sinkronisasi program" },
  ]).onConflictDoNothing().returning({ id: subKegiatanTable.id });

  const skRows = await db.select({ id: subKegiatanTable.id }).from(subKegiatanTable);
  const skIds = sks.length > 0 ? sks.map(s => s.id) : skRows.map(r => r.id);
  console.log("Sub kegiatan:", skIds.length);

  // Predefined items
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

  const itemRows = await db.select({ id: predefinedItemsTable.id }).from(predefinedItemsTable);
  const itemIds = items.length > 0 ? items.map(i => i.id) : itemRows.map(r => r.id);
  console.log("Predefined items:", itemIds.length);

  // Transactions
  if (skIds.length > 0 && itemIds.length > 0) {
    const adminRows = await db.select({ id: usersTable.id }).from(usersTable);
    const adminId = adminRows[0]?.id ?? 1;

    await db.insert(transactionsTable).values([
      { subKegiatanId: skIds[0], predefinedItemId: itemIds[0], createdBy: adminId, transactionDate: "2025-02-15", amount: "5500000", description: "Honorarium narasumber Bimtek ASN" },
      { subKegiatanId: skIds[0], predefinedItemId: itemIds[2], createdBy: adminId, transactionDate: "2025-02-20", amount: "2750000", description: "ATK pelaksanaan kegiatan" },
      { subKegiatanId: skIds[1], predefinedItemId: itemIds[0], createdBy: adminId, transactionDate: "2025-03-05", amount: "8500000", description: "Honorarium narasumber diklat kepemimpinan" },
      { subKegiatanId: skIds[1], predefinedItemId: itemIds[3], createdBy: adminId, transactionDate: "2025-03-10", amount: "4200000", description: "Konsumsi peserta diklat" },
      { subKegiatanId: skIds[1], predefinedItemId: itemIds[4], createdBy: adminId, transactionDate: "2025-03-15", amount: "3600000", description: "Perjalanan dinas monitoring diklat" },
      { subKegiatanId: skIds[2], predefinedItemId: itemIds[2], createdBy: adminId, transactionDate: "2025-04-01", amount: "1850000", description: "ATK pengelolaan berkas kepegawaian" },
      { subKegiatanId: skIds[2], predefinedItemId: itemIds[6], createdBy: adminId, transactionDate: "2025-04-05", amount: "3200000", description: "Cetak formulir dan berkas kepegawaian" },
      { subKegiatanId: skIds[3], predefinedItemId: itemIds[3], createdBy: adminId, transactionDate: "2025-04-10", amount: "2100000", description: "Konsumsi rapat koordinasi lintas OPD" },
    ]).onConflictDoNothing();
    console.log("Transactions seeded");
  }

  console.log("\nSeed complete!");
  console.log("Login: admin / admin123");
  console.log("Login: operator1 / operator123");
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
