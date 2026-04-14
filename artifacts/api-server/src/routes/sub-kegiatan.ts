import { Router, type IRouter } from "express";
import { db, subKegiatanTable, subKegiatanBudgetsTable, transactionsTable, predefinedItemsTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import {
  ListSubKegiatanQueryParams,
  CreateSubKegiatanBody,
  GetSubKegiatanParams,
  UpdateSubKegiatanParams,
  UpdateSubKegiatanBody,
  DeleteSubKegiatanParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    res.status(401).json({ error: "Unauthorized", message: "Silakan login terlebih dahulu" });
    return;
  }
  next();
}

function requireAdmin(req: any, res: any, next: any) {
  if (req.session?.userRole !== "admin") {
    res.status(403).json({ error: "Forbidden", message: "Akses ditolak" });
    return;
  }
  next();
}

router.get("/sub-kegiatan", requireAuth, async (req, res): Promise<void> => {
  const params = ListSubKegiatanQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }

  const query = params.data.fiscalYearId
    ? db.select().from(subKegiatanTable).where(eq(subKegiatanTable.fiscalYearId, params.data.fiscalYearId))
    : db.select().from(subKegiatanTable);

  const results = await query.orderBy(subKegiatanTable.code);
  res.json(results.map(sk => ({
    id: sk.id,
    fiscalYearId: sk.fiscalYearId,
    code: sk.code,
    name: sk.name,
    description: sk.description,
    pagu: parseFloat(sk.pagu),
    createdAt: sk.createdAt,
  })));
});

router.post("/sub-kegiatan", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateSubKegiatanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }
  const [sk] = await db.insert(subKegiatanTable).values({
    fiscalYearId: parsed.data.fiscalYearId,
    code: parsed.data.code,
    name: parsed.data.name,
    description: parsed.data.description,
    pagu: String(parsed.data.pagu),
  }).returning();
  res.status(201).json({
    id: sk.id,
    fiscalYearId: sk.fiscalYearId,
    code: sk.code,
    name: sk.name,
    description: sk.description,
    pagu: parseFloat(sk.pagu),
    createdAt: sk.createdAt,
  });
});

router.get("/sub-kegiatan/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetSubKegiatanParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }

  const [sk] = await db.select().from(subKegiatanTable).where(eq(subKegiatanTable.id, params.data.id));
  if (!sk) {
    res.status(404).json({ error: "Not found", message: "Sub kegiatan tidak ditemukan" });
    return;
  }

  const [spentResult] = await db.select({
    totalSpent: sql<string>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
    transactionCount: sql<number>`COUNT(*)`,
  }).from(transactionsTable).where(eq(transactionsTable.subKegiatanId, params.data.id));

  // Per-item budget breakdown
  const itemBudgets = await db
    .select({
      predefinedItemId: subKegiatanBudgetsTable.predefinedItemId,
      predefinedItemName: predefinedItemsTable.name,
      kodeRekening: predefinedItemsTable.kodeRekening,
      category: predefinedItemsTable.category,
      pagu: subKegiatanBudgetsTable.pagu,
    })
    .from(subKegiatanBudgetsTable)
    .leftJoin(predefinedItemsTable, eq(subKegiatanBudgetsTable.predefinedItemId, predefinedItemsTable.id))
    .where(eq(subKegiatanBudgetsTable.subKegiatanId, params.data.id))
    .orderBy(predefinedItemsTable.category, predefinedItemsTable.name);

  // Per-item realisasi
  const itemSpending = await db
    .select({
      predefinedItemId: transactionsTable.predefinedItemId,
      totalSpent: sql<string>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
    })
    .from(transactionsTable)
    .where(eq(transactionsTable.subKegiatanId, params.data.id))
    .groupBy(transactionsTable.predefinedItemId);

  const spendingMap = Object.fromEntries(itemSpending.map(s => [s.predefinedItemId, parseFloat(s.totalSpent)]));

  const itemBudgetsWithSpending = itemBudgets.map(item => {
    const itemPagu = parseFloat(item.pagu);
    const itemSpent = spendingMap[item.predefinedItemId] ?? 0;
    return {
      predefinedItemId: item.predefinedItemId,
      predefinedItemName: item.predefinedItemName,
      kodeRekening: item.kodeRekening,
      category: item.category,
      pagu: itemPagu,
      totalSpent: itemSpent,
      remaining: itemPagu - itemSpent,
      utilizationPercent: itemPagu > 0 ? Math.round((itemSpent / itemPagu) * 10000) / 100 : 0,
    };
  });

  // Compute pagu: if item budgets exist, sum them; else use sk.pagu
  const computedPagu = itemBudgets.length > 0
    ? itemBudgets.reduce((acc, b) => acc + parseFloat(b.pagu), 0)
    : parseFloat(sk.pagu);

  const pagu = computedPagu;
  const totalSpent = parseFloat(spentResult?.totalSpent ?? "0");
  const remaining = pagu - totalSpent;
  const utilizationPercent = pagu > 0 ? (totalSpent / pagu) * 100 : 0;

  res.json({
    id: sk.id,
    fiscalYearId: sk.fiscalYearId,
    code: sk.code,
    name: sk.name,
    description: sk.description,
    pagu,
    totalSpent,
    remaining,
    utilizationPercent: Math.round(utilizationPercent * 100) / 100,
    transactionCount: Number(spentResult?.transactionCount ?? 0),
    itemBudgets: itemBudgetsWithSpending,
    createdAt: sk.createdAt,
  });
});

// Upsert item budgets for a sub-kegiatan
router.post("/sub-kegiatan/:id/budgets", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const budgets: Array<{ predefinedItemId: number; pagu: number }> = req.body.budgets;
  if (!Array.isArray(budgets)) {
    res.status(400).json({ error: "Invalid request", message: "budgets must be an array" });
    return;
  }

  // Delete existing budgets and re-insert
  await db.delete(subKegiatanBudgetsTable).where(eq(subKegiatanBudgetsTable.subKegiatanId, id));

  if (budgets.length > 0) {
    await db.insert(subKegiatanBudgetsTable).values(
      budgets.map(b => ({
        subKegiatanId: id,
        predefinedItemId: b.predefinedItemId,
        pagu: String(b.pagu),
      }))
    );
  }

  // Optionally update pagu on sub_kegiatan to match sum
  const totalPagu = budgets.reduce((acc, b) => acc + b.pagu, 0);
  if (totalPagu > 0) {
    await db.update(subKegiatanTable).set({ pagu: String(totalPagu) }).where(eq(subKegiatanTable.id, id));
  }

  res.json({ message: "Rincian anggaran berhasil disimpan" });
});

router.put("/sub-kegiatan/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateSubKegiatanParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  const parsed = UpdateSubKegiatanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }
  const updateData: any = {};
  if (parsed.data.code !== undefined) updateData.code = parsed.data.code;
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;
  if (parsed.data.pagu !== undefined) updateData.pagu = String(parsed.data.pagu);

  const [sk] = await db.update(subKegiatanTable).set(updateData).where(eq(subKegiatanTable.id, params.data.id)).returning();
  if (!sk) {
    res.status(404).json({ error: "Not found", message: "Sub kegiatan tidak ditemukan" });
    return;
  }
  res.json({
    id: sk.id,
    fiscalYearId: sk.fiscalYearId,
    code: sk.code,
    name: sk.name,
    description: sk.description,
    pagu: parseFloat(sk.pagu),
    createdAt: sk.createdAt,
  });
});

router.delete("/sub-kegiatan/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteSubKegiatanParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  await db.delete(subKegiatanTable).where(eq(subKegiatanTable.id, params.data.id));
  res.json({ message: "Sub kegiatan berhasil dihapus" });
});

export default router;
