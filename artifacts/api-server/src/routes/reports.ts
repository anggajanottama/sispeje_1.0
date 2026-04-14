import { Router, type IRouter } from "express";
import { db, transactionsTable, subKegiatanTable, subKegiatanBudgetsTable, predefinedItemsTable, fiscalYearsTable, usersTable } from "@workspace/db";
import { eq, sql, desc } from "drizzle-orm";
import {
  GetDashboardSummaryQueryParams,
  GetBudgetUtilizationQueryParams,
  GetSpendingByItemQueryParams,
  GetRecentTransactionsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!req.session?.userId) {
    res.status(401).json({ error: "Unauthorized", message: "Silakan login terlebih dahulu" });
    return;
  }
  next();
}

router.get("/reports/dashboard", requireAuth, async (req, res): Promise<void> => {
  const params = GetDashboardSummaryQueryParams.safeParse(req.query);
  const fiscalYearId = (params.success ? params.data.fiscalYearId : undefined) ?? req.session?.activeFiscalYearId;

  let fiscalYear = null;
  if (fiscalYearId) {
    const [fy] = await db.select().from(fiscalYearsTable).where(eq(fiscalYearsTable.id, fiscalYearId));
    if (fy) fiscalYear = { id: fy.id, year: fy.year, label: fy.label, isActive: fy.isActive, createdAt: fy.createdAt };
  }

  const skWhereClause = fiscalYearId ? eq(subKegiatanTable.fiscalYearId, fiscalYearId) : undefined;

  const skQueryBase = db.select({
    totalPagu: sql<string>`COALESCE(SUM(${subKegiatanTable.pagu}), 0)`,
    subKegiatanCount: sql<number>`COUNT(DISTINCT ${subKegiatanTable.id})`,
  }).from(subKegiatanTable);

  const [skResult] = skWhereClause ? await skQueryBase.where(skWhereClause) : await skQueryBase;

  const txQueryBase = db
    .select({
      totalSpent: sql<string>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
      transactionCount: sql<number>`COUNT(*)`,
      archiveCount: sql<number>`COUNT(${transactionsTable.archiveFileName})`,
    })
    .from(transactionsTable)
    .leftJoin(subKegiatanTable, eq(transactionsTable.subKegiatanId, subKegiatanTable.id));

  const [txResult] = skWhereClause ? await txQueryBase.where(skWhereClause) : await txQueryBase;

  const totalPagu = parseFloat(skResult?.totalPagu ?? "0");
  const totalSpent = parseFloat(txResult?.totalSpent ?? "0");
  const totalRemaining = totalPagu - totalSpent;
  const overallUtilizationPercent = totalPagu > 0 ? (totalSpent / totalPagu) * 100 : 0;

  const monthlyQueryBase = db
    .select({
      month: sql<string>`TO_CHAR(${transactionsTable.transactionDate}::date, 'YYYY-MM')`,
      amount: sql<string>`SUM(${transactionsTable.amount})`,
    })
    .from(transactionsTable)
    .leftJoin(subKegiatanTable, eq(transactionsTable.subKegiatanId, subKegiatanTable.id))
    .groupBy(sql`TO_CHAR(${transactionsTable.transactionDate}::date, 'YYYY-MM')`)
    .orderBy(sql`TO_CHAR(${transactionsTable.transactionDate}::date, 'YYYY-MM')`);

  const monthlyData = skWhereClause ? await monthlyQueryBase.where(skWhereClause) : await monthlyQueryBase;

  res.json({
    totalPagu,
    totalSpent,
    totalRemaining,
    overallUtilizationPercent: Math.round(overallUtilizationPercent * 100) / 100,
    subKegiatanCount: Number(skResult?.subKegiatanCount ?? 0),
    transactionCount: Number(txResult?.transactionCount ?? 0),
    archiveCount: Number(txResult?.archiveCount ?? 0),
    monthlySpending: monthlyData.map(m => ({
      month: m.month,
      amount: parseFloat(m.amount ?? "0"),
    })),
    fiscalYear,
  });
});

router.get("/reports/budget-utilization", requireAuth, async (req, res): Promise<void> => {
  const params = GetBudgetUtilizationQueryParams.safeParse(req.query);
  const fiscalYearId = params.success ? params.data.fiscalYearId : undefined;

  const queryBase = db
    .select({
      subKegiatanId: subKegiatanTable.id,
      subKegiatanCode: subKegiatanTable.code,
      subKegiatanName: subKegiatanTable.name,
      pagu: subKegiatanTable.pagu,
      totalSpent: sql<string>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
      transactionCount: sql<number>`COUNT(${transactionsTable.id})`,
    })
    .from(subKegiatanTable)
    .leftJoin(transactionsTable, eq(transactionsTable.subKegiatanId, subKegiatanTable.id))
    .groupBy(subKegiatanTable.id, subKegiatanTable.code, subKegiatanTable.name, subKegiatanTable.pagu);

  const results = fiscalYearId
    ? await queryBase.where(eq(subKegiatanTable.fiscalYearId, fiscalYearId))
    : await queryBase;

  res.json(results.map(r => {
    const pagu = parseFloat(r.pagu);
    const totalSpent = parseFloat(r.totalSpent ?? "0");
    const remaining = pagu - totalSpent;
    const utilizationPercent = pagu > 0 ? (totalSpent / pagu) * 100 : 0;
    return {
      subKegiatanId: r.subKegiatanId,
      subKegiatanCode: r.subKegiatanCode,
      subKegiatanName: r.subKegiatanName,
      pagu,
      totalSpent,
      remaining,
      utilizationPercent: Math.round(utilizationPercent * 100) / 100,
      transactionCount: Number(r.transactionCount ?? 0),
    };
  }));
});

router.get("/reports/spending-by-item", requireAuth, async (req, res): Promise<void> => {
  const params = GetSpendingByItemQueryParams.safeParse(req.query);
  const fiscalYearId = params.success ? params.data.fiscalYearId : undefined;
  const subKegiatanId = params.success ? params.data.subKegiatanId : undefined;

  const queryBase = db
    .select({
      predefinedItemId: predefinedItemsTable.id,
      predefinedItemName: predefinedItemsTable.name,
      category: predefinedItemsTable.category,
      totalAmount: sql<string>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
      transactionCount: sql<number>`COUNT(${transactionsTable.id})`,
    })
    .from(predefinedItemsTable)
    .leftJoin(transactionsTable, eq(transactionsTable.predefinedItemId, predefinedItemsTable.id))
    .leftJoin(subKegiatanTable, eq(transactionsTable.subKegiatanId, subKegiatanTable.id))
    .groupBy(predefinedItemsTable.id, predefinedItemsTable.name, predefinedItemsTable.category);

  let results;
  if (subKegiatanId) {
    results = await queryBase.where(eq(transactionsTable.subKegiatanId, subKegiatanId));
  } else if (fiscalYearId) {
    results = await queryBase.where(eq(subKegiatanTable.fiscalYearId, fiscalYearId));
  } else {
    results = await queryBase;
  }

  res.json(results.map(r => ({
    predefinedItemId: r.predefinedItemId,
    predefinedItemName: r.predefinedItemName,
    category: r.category,
    totalAmount: parseFloat(r.totalAmount ?? "0"),
    transactionCount: Number(r.transactionCount ?? 0),
  })));
});

router.get("/reports/recent-transactions", requireAuth, async (req, res): Promise<void> => {
  const params = GetRecentTransactionsQueryParams.safeParse(req.query);
  const fiscalYearId = params.success ? params.data.fiscalYearId : undefined;
  const limit = (params.success ? params.data.limit : undefined) ?? 10;

  const queryBase = db
    .select({
      id: transactionsTable.id,
      subKegiatanId: transactionsTable.subKegiatanId,
      subKegiatanName: subKegiatanTable.name,
      predefinedItemId: transactionsTable.predefinedItemId,
      predefinedItemName: predefinedItemsTable.name,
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
    .orderBy(desc(transactionsTable.createdAt))
    .limit(limit);

  const results = fiscalYearId
    ? await queryBase.where(eq(subKegiatanTable.fiscalYearId, fiscalYearId))
    : await queryBase;

  res.json(results.map(tx => ({
    ...tx,
    amount: parseFloat(tx.amount),
  })));
});

// Grouped transactions report for Excel export: by sub-kegiatan → predefined item
router.get("/reports/transactions", requireAuth, async (req, res): Promise<void> => {
  const fiscalYearId = req.query.fiscalYearId ? parseInt(req.query.fiscalYearId as string) : null;

  const subKegiatanList = fiscalYearId
    ? await db.select().from(subKegiatanTable).where(eq(subKegiatanTable.fiscalYearId, fiscalYearId)).orderBy(subKegiatanTable.code)
    : await db.select().from(subKegiatanTable).orderBy(subKegiatanTable.code);

  const result = [];

  for (const sk of subKegiatanList) {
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
      .where(eq(subKegiatanBudgetsTable.subKegiatanId, sk.id))
      .orderBy(predefinedItemsTable.category, predefinedItemsTable.name);

    const itemSpending = await db
      .select({
        predefinedItemId: transactionsTable.predefinedItemId,
        predefinedItemName: predefinedItemsTable.name,
        kodeRekening: predefinedItemsTable.kodeRekening,
        category: predefinedItemsTable.category,
        totalSpent: sql<string>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
        txCount: sql<number>`COUNT(*)`,
      })
      .from(transactionsTable)
      .leftJoin(predefinedItemsTable, eq(transactionsTable.predefinedItemId, predefinedItemsTable.id))
      .where(eq(transactionsTable.subKegiatanId, sk.id))
      .groupBy(transactionsTable.predefinedItemId, predefinedItemsTable.name, predefinedItemsTable.kodeRekening, predefinedItemsTable.category)
      .orderBy(predefinedItemsTable.category, predefinedItemsTable.name);

    const itemMap = new Map<number, any>();
    for (const b of itemBudgets) {
      itemMap.set(b.predefinedItemId!, {
        predefinedItemId: b.predefinedItemId,
        predefinedItemName: b.predefinedItemName,
        kodeRekening: b.kodeRekening,
        category: b.category,
        pagu: parseFloat(b.pagu),
        totalSpent: 0,
        txCount: 0,
      });
    }
    for (const s of itemSpending) {
      if (itemMap.has(s.predefinedItemId!)) {
        itemMap.get(s.predefinedItemId!).totalSpent = parseFloat(s.totalSpent);
        itemMap.get(s.predefinedItemId!).txCount = Number(s.txCount);
      } else {
        itemMap.set(s.predefinedItemId!, {
          predefinedItemId: s.predefinedItemId,
          predefinedItemName: s.predefinedItemName,
          kodeRekening: s.kodeRekening,
          category: s.category,
          pagu: 0,
          totalSpent: parseFloat(s.totalSpent),
          txCount: Number(s.txCount),
        });
      }
    }

    const items = Array.from(itemMap.values()).map(item => ({
      ...item,
      remaining: item.pagu - item.totalSpent,
      utilizationPercent: item.pagu > 0 ? Math.round((item.totalSpent / item.pagu) * 10000) / 100 : 0,
    }));

    const totalPagu = itemBudgets.length > 0
      ? itemBudgets.reduce((acc, b) => acc + parseFloat(b.pagu), 0)
      : parseFloat(sk.pagu);
    const totalSpent = items.reduce((acc, i) => acc + i.totalSpent, 0);

    result.push({
      id: sk.id,
      code: sk.code,
      name: sk.name,
      pagu: totalPagu,
      totalSpent,
      remaining: totalPagu - totalSpent,
      utilizationPercent: totalPagu > 0 ? Math.round((totalSpent / totalPagu) * 10000) / 100 : 0,
      items,
    });
  }

  res.json(result);
});

export default router;
