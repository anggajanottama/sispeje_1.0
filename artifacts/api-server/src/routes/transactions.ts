import { Router, type IRouter } from "express";
import multer from "multer";
import { db, transactionsTable, subKegiatanTable, predefinedItemsTable, usersTable } from "@workspace/db";
import { eq, and, desc, count, sql } from "drizzle-orm";
import {
  ListTransactionsQueryParams,
  GetTransactionParams,
  UpdateTransactionParams,
  DeleteTransactionParams,
  GetTransactionArchiveParams,
} from "@workspace/api-zod";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1 * 1024 * 1024 } });

function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    res.status(401).json({ error: "Unauthorized", message: "Silakan login terlebih dahulu" });
    return;
  }
  next();
}

async function getTransactionWithDetails(id: number) {
  const [tx] = await db
    .select({
      id: transactionsTable.id,
      subKegiatanId: transactionsTable.subKegiatanId,
      subKegiatanName: subKegiatanTable.name,
      subKegiatanCode: subKegiatanTable.code,
      predefinedItemId: transactionsTable.predefinedItemId,
      predefinedItemName: predefinedItemsTable.name,
      predefinedItemKodeRekening: predefinedItemsTable.kodeRekening,
      transactionDate: transactionsTable.transactionDate,
      amount: transactionsTable.amount,
      description: transactionsTable.description,
      archiveFileName: transactionsTable.archiveFileName,
      archiveMimeType: transactionsTable.archiveMimeType,
      createdById: transactionsTable.createdById,
      createdByName: usersTable.fullName,
      createdAt: transactionsTable.createdAt,
    })
    .from(transactionsTable)
    .leftJoin(subKegiatanTable, eq(transactionsTable.subKegiatanId, subKegiatanTable.id))
    .leftJoin(predefinedItemsTable, eq(transactionsTable.predefinedItemId, predefinedItemsTable.id))
    .leftJoin(usersTable, eq(transactionsTable.createdById, usersTable.id))
    .where(eq(transactionsTable.id, id));

  if (!tx) return null;
  return { ...tx, amount: parseFloat(tx.amount) };
}

router.get("/transactions", requireAuth, async (req, res): Promise<void> => {
  const params = ListTransactionsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  const { subKegiatanId, fiscalYearId, page = 1, limit = 20 } = params.data;
  const offset = (page - 1) * limit;

  const conditions: any[] = [];
  if (subKegiatanId) conditions.push(eq(transactionsTable.subKegiatanId, subKegiatanId));
  if (fiscalYearId) conditions.push(eq(subKegiatanTable.fiscalYearId, fiscalYearId));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const selectFields = {
    id: transactionsTable.id,
    subKegiatanId: transactionsTable.subKegiatanId,
    subKegiatanName: subKegiatanTable.name,
    subKegiatanCode: subKegiatanTable.code,
    predefinedItemId: transactionsTable.predefinedItemId,
    predefinedItemName: predefinedItemsTable.name,
    predefinedItemKodeRekening: predefinedItemsTable.kodeRekening,
    transactionDate: transactionsTable.transactionDate,
    amount: transactionsTable.amount,
    description: transactionsTable.description,
    archiveFileName: transactionsTable.archiveFileName,
    archiveMimeType: transactionsTable.archiveMimeType,
    createdById: transactionsTable.createdById,
    createdByName: usersTable.fullName,
    createdAt: transactionsTable.createdAt,
  };

  const baseQuery = db
    .select(selectFields)
    .from(transactionsTable)
    .leftJoin(subKegiatanTable, eq(transactionsTable.subKegiatanId, subKegiatanTable.id))
    .leftJoin(predefinedItemsTable, eq(transactionsTable.predefinedItemId, predefinedItemsTable.id))
    .leftJoin(usersTable, eq(transactionsTable.createdById, usersTable.id));

  const [totalResult] = await db
    .select({ count: count() })
    .from(transactionsTable)
    .leftJoin(subKegiatanTable, eq(transactionsTable.subKegiatanId, subKegiatanTable.id))
    .where(whereClause);

  const total = Number(totalResult?.count ?? 0);

  const data = whereClause
    ? await baseQuery.where(whereClause).orderBy(desc(transactionsTable.transactionDate)).limit(limit).offset(offset)
    : await baseQuery.orderBy(desc(transactionsTable.transactionDate)).limit(limit).offset(offset);

  res.json({
    data: data.map(tx => ({ ...tx, amount: parseFloat(tx.amount) })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});

router.post("/transactions", requireAuth, upload.single("archiveFile"), async (req, res): Promise<void> => {
  try {
    const subKegiatanId = parseInt(req.body.subKegiatanId);
    const predefinedItemId = parseInt(req.body.predefinedItemId);
    const amount = parseFloat(req.body.amount);
    const transactionDate = req.body.transactionDate;
    const description = req.body.description || null;

    if (!subKegiatanId || !predefinedItemId || isNaN(amount) || !transactionDate) {
      res.status(400).json({ error: "Invalid request", message: "Field wajib tidak lengkap" });
      return;
    }

    const archiveFile = req.file;
    let archiveData: string | undefined;
    let archiveFileName: string | undefined;
    let archiveMimeType: string | undefined;

    if (archiveFile) {
      archiveData = archiveFile.buffer.toString("base64");
      archiveFileName = archiveFile.originalname;
      archiveMimeType = archiveFile.mimetype;
    }

    const [tx] = await db.insert(transactionsTable).values({
      subKegiatanId,
      predefinedItemId,
      transactionDate,
      amount: String(amount),
      description,
      archiveFileName,
      archiveMimeType,
      archiveData,
      createdById: req.session.userId,
    }).returning();

    const result = await getTransactionWithDetails(tx.id);
    res.status(201).json(result);
  } catch (err: any) {
    if (err.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({ error: "File too large", message: "Ukuran file maksimal 1 MB" });
      return;
    }
    res.status(500).json({ error: "Server error", message: err?.message ?? "Terjadi kesalahan server" });
  }
});

router.get("/transactions/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  const tx = await getTransactionWithDetails(params.data.id);
  if (!tx) {
    res.status(404).json({ error: "Not found", message: "Transaksi tidak ditemukan" });
    return;
  }
  res.json(tx);
});

router.put("/transactions/:id", requireAuth, upload.single("archiveFile"), async (req, res): Promise<void> => {
  const params = UpdateTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }

  const updateData: any = {};
  if (req.body.predefinedItemId) updateData.predefinedItemId = parseInt(req.body.predefinedItemId);
  if (req.body.transactionDate) updateData.transactionDate = req.body.transactionDate;
  if (req.body.amount) updateData.amount = String(parseFloat(req.body.amount));
  if (req.body.description !== undefined) updateData.description = req.body.description || null;

  const archiveFile = req.file;
  if (archiveFile) {
    updateData.archiveData = archiveFile.buffer.toString("base64");
    updateData.archiveFileName = archiveFile.originalname;
    updateData.archiveMimeType = archiveFile.mimetype;
  }

  const [tx] = await db.update(transactionsTable).set(updateData).where(eq(transactionsTable.id, params.data.id)).returning();
  if (!tx) {
    res.status(404).json({ error: "Not found", message: "Transaksi tidak ditemukan" });
    return;
  }

  const result = await getTransactionWithDetails(tx.id);
  res.json(result);
});

router.delete("/transactions/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  await db.delete(transactionsTable).where(eq(transactionsTable.id, params.data.id));
  res.json({ message: "Transaksi berhasil dihapus" });
});

router.get("/transactions/:id/archive", requireAuth, async (req, res): Promise<void> => {
  const params = GetTransactionArchiveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  const [tx] = await db.select().from(transactionsTable).where(eq(transactionsTable.id, params.data.id));
  if (!tx || !tx.archiveData) {
    res.status(404).json({ error: "Not found", message: "Arsip tidak ditemukan" });
    return;
  }
  const buffer = Buffer.from(tx.archiveData, "base64");
  res.setHeader("Content-Type", tx.archiveMimeType ?? "application/octet-stream");
  res.setHeader("Content-Disposition", `inline; filename="${tx.archiveFileName ?? "archive"}"`);
  res.send(buffer);
});

export default router;
