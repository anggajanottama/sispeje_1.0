import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  useListTransactions,
  useDeleteTransaction,
  getListTransactionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { formatRupiah, formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, Archive, Trash2, FileEdit, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";

export default function TransactionsPage() {
  const { activeFiscalYearId } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);

  const params = { fiscalYearId: activeFiscalYearId ?? undefined, page, limit: 20 };

  const { data: txList, isLoading } = useListTransactions(params, {
    query: { queryKey: getListTransactionsQueryKey(params) }
  } as any);

  const deleteTx = useDeleteTransaction();

  const result = txList as any;
  const transactions = result?.data ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 1;

  const handleDelete = (id: number) => {
    if (!confirm("Hapus transaksi ini?")) return;
    deleteTx.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey(params) });
        toast({ title: "Transaksi berhasil dihapus" });
      },
      onError: () => toast({ variant: "destructive", title: "Gagal menghapus transaksi" }),
    });
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const query = new URLSearchParams();
      if (activeFiscalYearId) query.set("fiscalYearId", String(activeFiscalYearId));
      query.set("limit", "9999");
      query.set("page", "1");

      const res = await fetch(`/api/transactions?${query.toString()}`);
      if (!res.ok) throw new Error("Gagal mengambil data transaksi");
      const data = await res.json();
      const allTx = data.data ?? [];

      const rows: any[][] = [
        ["DAFTAR TRANSAKSI - SISPEJE"],
        ["BKPSDM Pamekasan"],
        [activeFiscalYearId ? `Tahun Anggaran: ${activeFiscalYearId}` : "Semua Tahun Anggaran"],
        [],
        ["No", "Tanggal", "Sub Kegiatan", "Jenis Belanja", "Kode Rekening", "Keterangan", "Jumlah (Rp)", "Arsip"],
      ];

      allTx.forEach((tx: any, i: number) => {
        rows.push([
          i + 1,
          tx.transactionDate,
          tx.subKegiatanName ?? "-",
          tx.predefinedItemName ?? "-",
          tx.predefinedItemKodeRekening ?? "-",
          tx.description ?? "-",
          tx.amount,
          tx.archiveFileName ? tx.archiveFileName : "-",
        ]);
      });

      rows.push([]);
      rows.push(["", "", "", "", "", "TOTAL", allTx.reduce((acc: number, tx: any) => acc + tx.amount, 0), ""]);

      const ws = XLSX.utils.aoa_to_sheet(rows);
      ws["!cols"] = [
        { wch: 5 }, { wch: 14 }, { wch: 35 }, { wch: 30 }, { wch: 22 }, { wch: 30 }, { wch: 18 }, { wch: 25 },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Transaksi");

      const fileName = activeFiscalYearId
        ? `Transaksi_SISPEJE_TA${activeFiscalYearId}.xlsx`
        : "Transaksi_SISPEJE.xlsx";

      XLSX.writeFile(wb, fileName);
      toast({ title: "File Excel berhasil diunduh" });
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
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Transaksi</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Daftar semua transaksi belanja{total > 0 ? ` — ${total} total` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportExcel} disabled={exporting} data-testid="button-export-transactions">
            <Download className="h-4 w-4 mr-2" />
            {exporting ? "Mengunduh..." : "Export Excel"}
          </Button>
          <Button asChild data-testid="button-add-transaction">
            <Link href="/transactions/new"><a className="flex items-center gap-2"><Plus className="h-4 w-4" /> Tambah Transaksi</a></Link>
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-card-border shadow-sm">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">Belum ada transaksi</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-muted-foreground font-medium">Tanggal</th>
                  <th className="text-left p-4 text-muted-foreground font-medium">Sub Kegiatan</th>
                  <th className="text-left p-4 text-muted-foreground font-medium">Jenis Belanja</th>
                  <th className="text-left p-4 text-muted-foreground font-medium">Keterangan</th>
                  <th className="text-right p-4 text-muted-foreground font-medium">Jumlah</th>
                  <th className="text-center p-4 text-muted-foreground font-medium">Arsip</th>
                  <th className="text-center p-4 text-muted-foreground font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx: any) => (
                  <tr key={tx.id} data-testid={`tx-row-${tx.id}`} className="border-b border-border hover:bg-accent/50 transition-colors">
                    <td className="p-4 text-muted-foreground whitespace-nowrap">{formatDate(tx.transactionDate)}</td>
                    <td className="p-4 max-w-[150px]">
                      <span className="font-medium text-foreground truncate block">{tx.subKegiatanName}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-foreground">{tx.predefinedItemName}</span>
                    </td>
                    <td className="p-4 text-muted-foreground max-w-[180px] truncate">{tx.description || "-"}</td>
                    <td className="p-4 text-right font-semibold text-foreground whitespace-nowrap">{formatRupiah(tx.amount)}</td>
                    <td className="p-4 text-center">
                      {tx.archiveFileName ? (
                        <a href={`/api/transactions/${tx.id}/archive`} target="_blank" rel="noopener noreferrer"
                          data-testid={`archive-link-${tx.id}`}
                          className="inline-flex items-center gap-1 text-primary text-xs hover:underline">
                          <Archive className="h-3.5 w-3.5" /> Lihat
                        </a>
                      ) : <span className="text-muted-foreground text-xs">-</span>}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                          <Link href={`/transactions/${tx.id}`}><a><FileEdit className="h-3.5 w-3.5" /></a></Link>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(tx.id)} data-testid={`button-delete-tx-${tx.id}`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-border">
            <p className="text-sm text-muted-foreground">Halaman {page} dari {totalPages}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
