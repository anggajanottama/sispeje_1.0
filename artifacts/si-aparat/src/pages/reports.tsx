import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  useGetBudgetUtilization,
  useGetSpendingByItem,
  useGetDashboardSummary,
  getGetBudgetUtilizationQueryKey,
  getGetSpendingByItemQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { formatRupiah, formatPercent } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import * as XLSX from "xlsx";
import { useToast } from "@/hooks/use-toast";

const COLORS = ["hsl(219,100%,50%)", "hsl(134,61%,41%)", "hsl(28,100%,50%)", "hsl(243,75%,59%)", "hsl(3,100%,59%)", "hsl(198,90%,45%)"];

export default function ReportsPage() {
  const { activeFiscalYearId } = useAuth();
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);
  const params = activeFiscalYearId ? { fiscalYearId: activeFiscalYearId } : {};

  const { data: utilization, isLoading: utilLoading } = useGetBudgetUtilization(params, {
    query: { queryKey: getGetBudgetUtilizationQueryKey(params) }
  } as any);

  const { data: spendingByItem, isLoading: itemLoading } = useGetSpendingByItem(params, {
    query: { queryKey: getGetSpendingByItemQueryKey(params) }
  } as any);

  const { data: summary } = useGetDashboardSummary(params, {
    query: { queryKey: getGetDashboardSummaryQueryKey(params) }
  } as any);

  const util = utilization as any[] ?? [];
  const items = spendingByItem as any[] ?? [];
  const s = summary as any;

  const utilChartData = util.map(u => ({
    name: u.subKegiatanCode,
    pagu: u.pagu,
    realisasi: u.totalSpent,
    sisa: Math.max(0, u.remaining),
  }));

  const itemChartData = items
    .filter(i => i.totalAmount > 0)
    .sort((a, b) => b.totalAmount - a.totalAmount)
    .slice(0, 8)
    .map(i => ({
      name: i.predefinedItemName,
      value: i.totalAmount,
      count: i.transactionCount,
    }));

  const monthlyData = s?.monthlySpending?.map((m: any) => ({
    month: m.month?.slice(5) ?? m.month,
    jumlah: m.amount,
  })) ?? [];

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const query = activeFiscalYearId ? `?fiscalYearId=${activeFiscalYearId}` : "";
      const res = await fetch(`/api/reports/transactions${query}`);
      if (!res.ok) throw new Error("Gagal mengambil data laporan");
      const data: any[] = await res.json();

      const wb = XLSX.utils.book_new();

      // Sheet 1: Summary
      const summaryRows: any[][] = [
        ["LAPORAN REALISASI ANGGARAN - SISPEJE"],
        ["BKPSDM Pamekasan"],
        [activeFiscalYearId ? `Tahun Anggaran: ${activeFiscalYearId}` : "Semua Tahun Anggaran"],
        [],
        ["Sub Kegiatan", "Kode", "Pagu (Rp)", "Realisasi (Rp)", "Sisa (Rp)", "Serapan (%)"],
      ];
      for (const sk of data) {
        summaryRows.push([sk.name, sk.code, sk.pagu, sk.totalSpent, sk.remaining, sk.utilizationPercent]);
      }
      const totalPagu = data.reduce((acc, sk) => acc + sk.pagu, 0);
      const totalRealisasi = data.reduce((acc, sk) => acc + sk.totalSpent, 0);
      const totalSisa = totalPagu - totalRealisasi;
      summaryRows.push([]);
      summaryRows.push(["TOTAL", "", totalPagu, totalRealisasi, totalSisa, totalPagu > 0 ? Math.round((totalRealisasi / totalPagu) * 10000) / 100 : 0]);

      const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
      wsSummary["!cols"] = [{ wch: 40 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, wsSummary, "Rekap Per Sub Kegiatan");

      // Sheet 2: Detail per item
      const detailRows: any[][] = [
        ["RINCIAN REALISASI PER JENIS BELANJA"],
        ["BKPSDM Pamekasan"],
        [],
        ["Sub Kegiatan", "Kode Sub Kegiatan", "Jenis Belanja", "Kode Rekening", "Pagu (Rp)", "Realisasi (Rp)", "Sisa (Rp)", "Serapan (%)"],
      ];
      for (const sk of data) {
        for (const item of sk.items) {
          detailRows.push([
            sk.name,
            sk.code,
            item.predefinedItemName ?? "-",
            item.kodeRekening ?? "-",
            item.pagu,
            item.totalSpent,
            item.remaining,
            item.utilizationPercent,
          ]);
        }
      }

      const wsDetail = XLSX.utils.aoa_to_sheet(detailRows);
      wsDetail["!cols"] = [{ wch: 40 }, { wch: 15 }, { wch: 35 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, wsDetail, "Rincian Per Jenis Belanja");

      const fileName = activeFiscalYearId
        ? `Laporan_SISPEJE_TA${activeFiscalYearId}.xlsx`
        : "Laporan_SISPEJE.xlsx";

      XLSX.writeFile(wb, fileName);
      toast({ title: "Laporan Excel berhasil diunduh" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Gagal ekspor", description: err.message });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Laporan</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Analisis serapan dan realisasi anggaran</p>
        </div>
        <Button onClick={handleExportExcel} disabled={exporting} data-testid="button-export-excel">
          <Download className="h-4 w-4 mr-2" />
          {exporting ? "Mengunduh..." : "Export Excel"}
        </Button>
      </div>

      {/* Budget utilization per sub-kegiatan */}
      <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
        <h2 className="font-semibold text-foreground mb-5">Serapan Anggaran Per Sub Kegiatan</h2>
        {utilLoading ? (
          <Skeleton className="h-64 rounded-xl" />
        ) : util.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Belum ada data</div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={utilChartData} margin={{ top: 0, right: 0, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} angle={-15} textAnchor="end" />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `${(v/1000000).toFixed(0)}jt`} />
                <Tooltip
                  formatter={(v: any, name: string) => [formatRupiah(v), name === "pagu" ? "Pagu" : name === "realisasi" ? "Realisasi" : "Sisa"]}
                  contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }}
                />
                <Bar dataKey="pagu" fill="hsl(var(--muted))" name="Pagu" radius={[4, 4, 0, 0]} />
                <Bar dataKey="realisasi" fill="hsl(var(--primary))" name="Realisasi" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 text-muted-foreground font-medium">Sub Kegiatan</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">Pagu</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">Realisasi</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">Sisa</th>
                    <th className="text-center p-3 text-muted-foreground font-medium">Serapan</th>
                  </tr>
                </thead>
                <tbody>
                  {util.map((u: any) => (
                    <tr key={u.subKegiatanId} className="border-b border-border hover:bg-accent/50">
                      <td className="p-3">
                        <span className="font-mono text-xs text-primary mr-2">{u.subKegiatanCode}</span>
                        <span className="text-foreground">{u.subKegiatanName}</span>
                      </td>
                      <td className="p-3 text-right text-foreground">{formatRupiah(u.pagu)}</td>
                      <td className="p-3 text-right text-green-600 font-medium">{formatRupiah(u.totalSpent)}</td>
                      <td className="p-3 text-right">
                        <span className={u.remaining < 0 ? "text-destructive font-medium" : "text-foreground"}>{formatRupiah(u.remaining)}</span>
                      </td>
                      <td className="p-3 text-center">
                        <span className={`text-xs font-bold ${u.utilizationPercent > 90 ? "text-destructive" : "text-primary"}`}>
                          {formatPercent(u.utilizationPercent)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Spending by item */}
        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
          <h2 className="font-semibold text-foreground mb-5">Realisasi Per Jenis Belanja</h2>
          {itemLoading ? (
            <Skeleton className="h-64 rounded-xl" />
          ) : itemChartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Belum ada data</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={itemChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {itemChartData.map((_, i) => (
                    <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: any) => formatRupiah(v)} contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Monthly trend */}
        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
          <h2 className="font-semibold text-foreground mb-5">Tren Realisasi Bulanan</h2>
          {monthlyData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Belum ada data</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `${(v/1000000).toFixed(0)}jt`} />
                <Tooltip formatter={(v: any) => [formatRupiah(v), "Realisasi"]} contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                <Bar dataKey="jumlah" fill="hsl(var(--chart-2))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
