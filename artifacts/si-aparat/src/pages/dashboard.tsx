import { useAuth } from "@/contexts/AuthContext";
import {
  useGetDashboardSummary,
  useGetBudgetUtilization,
  useGetRecentTransactions,
  getGetDashboardSummaryQueryKey,
  getGetBudgetUtilizationQueryKey,
  getGetRecentTransactionsQueryKey,
} from "@workspace/api-client-react";
import { formatRupiah, formatPercent, formatDateShort } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { TrendingUp, Wallet, PiggyBank, FileText, Archive, Activity } from "lucide-react";

function StatCard({ title, value, subtitle, icon: Icon, color }: {
  title: string;
  value: string;
  subtitle?: string;
  icon: any;
  color: string;
}) {
  return (
    <div data-testid={`stat-${title.toLowerCase().replace(/\s/g, "-")}`}
      className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1 tracking-tight">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        <div className={`p-2.5 rounded-xl ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { activeFiscalYearId } = useAuth();
  const params = activeFiscalYearId ? { fiscalYearId: activeFiscalYearId } : {};

  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary(params, {
    query: { queryKey: getGetDashboardSummaryQueryKey(params) }
  } as any);

  const { data: utilization, isLoading: utilLoading } = useGetBudgetUtilization(params, {
    query: { queryKey: getGetBudgetUtilizationQueryKey(params) }
  } as any);

  const { data: recentTx, isLoading: txLoading } = useGetRecentTransactions(
    { ...params, limit: 8 },
    { query: { queryKey: getGetRecentTransactionsQueryKey({ ...params, limit: 8 }) } } as any
  );

  const s = summary as any;
  const util = utilization as any[];
  const recent = recentTx as any[];

  const monthlyData = s?.monthlySpending?.map((m: any) => ({
    month: m.month?.slice(5) ?? m.month,
    jumlah: m.amount,
  })) ?? [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {s?.fiscalYear ? `Tahun Anggaran ${s.fiscalYear.label}` : "Ringkasan Anggaran"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          <>
            <StatCard title="Total Pagu" value={formatRupiah(s?.totalPagu ?? 0)} subtitle="Anggaran tersedia" icon={Wallet} color="bg-primary/10 text-primary" />
            <StatCard title="Realisasi" value={formatRupiah(s?.totalSpent ?? 0)} subtitle={`${formatPercent(s?.overallUtilizationPercent ?? 0)} terpakai`} icon={TrendingUp} color="bg-green-100 text-green-600" />
            <StatCard title="Sisa Anggaran" value={formatRupiah(s?.totalRemaining ?? 0)} subtitle="Belum terpakai" icon={PiggyBank} color="bg-orange-100 text-orange-600" />
            <StatCard title="Transaksi" value={String(s?.transactionCount ?? 0)} subtitle={`${s?.archiveCount ?? 0} arsip digital`} icon={FileText} color="bg-purple-100 text-purple-600" />
          </>
        )}
      </div>

      {/* Overall utilization bar */}
      {!summaryLoading && s && (
        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-foreground">Tingkat Serapan Anggaran</h2>
            <span className="text-lg font-bold text-primary">{formatPercent(s.overallUtilizationPercent ?? 0)}</span>
          </div>
          <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
            <div
              data-testid="utilization-bar"
              className="h-full bg-primary rounded-full transition-all duration-700"
              style={{ width: `${Math.min(s.overallUtilizationPercent ?? 0, 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>Rp 0</span>
            <span>{formatRupiah(s.totalPagu ?? 0)}</span>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Monthly spending chart */}
        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
          <h2 className="font-semibold text-foreground mb-4">Realisasi Per Bulan</h2>
          {summaryLoading ? (
            <Skeleton className="h-48 rounded-xl" />
          ) : monthlyData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              Belum ada data
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `${(v/1000000).toFixed(0)}jt`} />
                <Tooltip
                  formatter={(v: any) => [formatRupiah(v), "Realisasi"]}
                  contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }}
                />
                <Bar dataKey="jumlah" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Budget utilization per sub-kegiatan */}
        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
          <h2 className="font-semibold text-foreground mb-4">Serapan Per Sub Kegiatan</h2>
          {utilLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
            </div>
          ) : !util || util.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              Belum ada data
            </div>
          ) : (
            <div className="space-y-4">
              {util.slice(0, 5).map((item: any) => (
                <div key={item.subKegiatanId}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-foreground truncate max-w-[60%]" title={item.subKegiatanName}>
                      {item.subKegiatanCode}
                    </span>
                    <span className="text-muted-foreground text-xs">{formatPercent(item.utilizationPercent)}</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(item.utilizationPercent, 100)}%`,
                        background: item.utilizationPercent > 90 ? "hsl(var(--destructive))" : item.utilizationPercent > 70 ? "hsl(var(--chart-3))" : "hsl(var(--primary))",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground">Transaksi Terbaru</h2>
          <Link href="/transactions">
            <a className="text-sm text-primary hover:underline">Lihat semua</a>
          </Link>
        </div>
        {txLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : !recent || recent.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground text-sm">Belum ada transaksi</div>
        ) : (
          <div className="space-y-2">
            {recent.map((tx: any) => (
              <Link key={tx.id} href={`/transactions/${tx.id}`}>
                <a
                  data-testid={`tx-row-${tx.id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-accent transition-all duration-150 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Activity className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{tx.predefinedItemName ?? "-"}</p>
                      <p className="text-xs text-muted-foreground">{tx.subKegiatanName} · {formatDateShort(tx.transactionDate)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">{formatRupiah(tx.amount)}</p>
                    {tx.archiveFileName && (
                      <span className="text-xs text-primary flex items-center gap-1 justify-end">
                        <Archive className="h-3 w-3" /> Arsip
                      </span>
                    )}
                  </div>
                </a>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
