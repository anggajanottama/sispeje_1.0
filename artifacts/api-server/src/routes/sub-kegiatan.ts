import { Router, type IRouter } from "express";
import { db, subKegiatanTable, transactionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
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
  let query = db.select().from(subKegiatanTable);
  if (params.data.fiscalYearId) {
    const results = await db.select().from(subKegiatanTable).where(eq(subKegiatanTable.fiscalYearId, params.data.fiscalYearId));
    res.json(results.map(sk => ({
      id: sk.id,
      fiscalYearId: sk.fiscalYearId,
      code: sk.code,
      name: sk.name,
      description: sk.description,
      pagu: parseFloat(sk.pagu),
      createdAt: sk.createdAt,
    })));
    return;
  }
  const results = await db.select().from(subKegiatanTable);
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
  const spentResult = await db.select({
    totalSpent: sql<string>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
    transactionCount: sql<number>`COUNT(*)`,
  }).from(transactionsTable).where(eq(transactionsTable.subKegiatanId, params.data.id));
  
  const pagu = parseFloat(sk.pagu);
  const totalSpent = parseFloat(spentResult[0]?.totalSpent ?? "0");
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
    transactionCount: Number(spentResult[0]?.transactionCount ?? 0),
    createdAt: sk.createdAt,
  });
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
