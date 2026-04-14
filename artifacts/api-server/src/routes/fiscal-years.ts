import { Router, type IRouter } from "express";
import { db, fiscalYearsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateFiscalYearBody,
  GetFiscalYearParams,
  UpdateFiscalYearParams,
  UpdateFiscalYearBody,
  DeleteFiscalYearParams,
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

router.get("/fiscal-years", requireAuth, async (req, res): Promise<void> => {
  const years = await db.select().from(fiscalYearsTable).orderBy(fiscalYearsTable.year);
  res.json(years.map(y => ({
    id: y.id,
    year: y.year,
    label: y.label,
    isActive: y.isActive,
    createdAt: y.createdAt,
  })));
});

router.post("/fiscal-years", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateFiscalYearBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }
  const [year] = await db.insert(fiscalYearsTable).values({
    year: parsed.data.year,
    label: parsed.data.label,
    isActive: parsed.data.isActive ?? true,
  }).returning();
  res.status(201).json({
    id: year.id,
    year: year.year,
    label: year.label,
    isActive: year.isActive,
    createdAt: year.createdAt,
  });
});

router.get("/fiscal-years/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetFiscalYearParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  const [year] = await db.select().from(fiscalYearsTable).where(eq(fiscalYearsTable.id, params.data.id));
  if (!year) {
    res.status(404).json({ error: "Not found", message: "Tahun anggaran tidak ditemukan" });
    return;
  }
  res.json({ id: year.id, year: year.year, label: year.label, isActive: year.isActive, createdAt: year.createdAt });
});

router.put("/fiscal-years/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateFiscalYearParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  const parsed = UpdateFiscalYearBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }
  const [year] = await db.update(fiscalYearsTable).set(parsed.data).where(eq(fiscalYearsTable.id, params.data.id)).returning();
  if (!year) {
    res.status(404).json({ error: "Not found", message: "Tahun anggaran tidak ditemukan" });
    return;
  }
  res.json({ id: year.id, year: year.year, label: year.label, isActive: year.isActive, createdAt: year.createdAt });
});

router.delete("/fiscal-years/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteFiscalYearParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  await db.delete(fiscalYearsTable).where(eq(fiscalYearsTable.id, params.data.id));
  res.json({ message: "Tahun anggaran berhasil dihapus" });
});

export default router;
