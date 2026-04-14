import { Router, type IRouter } from "express";
import { db, predefinedItemsTable } from "@workspace/db";
import { eq, ilike } from "drizzle-orm";
import {
  ListPredefinedItemsQueryParams,
  CreatePredefinedItemBody,
  UpdatePredefinedItemParams,
  UpdatePredefinedItemBody,
  DeletePredefinedItemParams,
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

router.get("/predefined-items", requireAuth, async (req, res): Promise<void> => {
  const params = ListPredefinedItemsQueryParams.safeParse(req.query);
  let items;
  if (params.success && params.data.search) {
    items = await db.select().from(predefinedItemsTable).where(ilike(predefinedItemsTable.name, `%${params.data.search}%`));
  } else {
    items = await db.select().from(predefinedItemsTable).orderBy(predefinedItemsTable.name);
  }
  res.json(items.map(i => ({
    id: i.id,
    name: i.name,
    description: i.description,
    category: i.category,
    createdAt: i.createdAt,
  })));
});

router.post("/predefined-items", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreatePredefinedItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }
  const [item] = await db.insert(predefinedItemsTable).values({
    name: parsed.data.name,
    description: parsed.data.description,
    category: parsed.data.category,
  }).returning();
  res.status(201).json({
    id: item.id,
    name: item.name,
    description: item.description,
    category: item.category,
    createdAt: item.createdAt,
  });
});

router.put("/predefined-items/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = UpdatePredefinedItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  const parsed = UpdatePredefinedItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }
  const [item] = await db.update(predefinedItemsTable).set(parsed.data).where(eq(predefinedItemsTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Not found", message: "Item tidak ditemukan" });
    return;
  }
  res.json({
    id: item.id,
    name: item.name,
    description: item.description,
    category: item.category,
    createdAt: item.createdAt,
  });
});

router.delete("/predefined-items/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = DeletePredefinedItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params", message: params.error.message });
    return;
  }
  await db.delete(predefinedItemsTable).where(eq(predefinedItemsTable.id, params.data.id));
  res.json({ message: "Item berhasil dihapus" });
});

export default router;
