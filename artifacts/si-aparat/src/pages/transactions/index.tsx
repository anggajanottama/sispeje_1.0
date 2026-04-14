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
import { Badge } from "@/components/ui/badge";
import { Plus, Archive, Trash2, FileEdit, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function TransactionsPage() {
  const { activeFiscalYearId } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [page, setPage] = useState(1);

  const params = { fiscalYearId: activeFiscalYearId ?? undefined, page, limit: 20 };

  const { data: txList, isLoading } = useListTransactions(params, {
    query: { queryKey: getListTransactionsQueryKey(params) }
  } as any);

  const deleteTx = useDeleteTransaction();

  const result = txList as any;
  const transactions = result?.data ?? [];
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Transaksi</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Daftar semua transaksi belanja</p>
        </div>
        <Button asChild data-testid="button-add-transaction">
          <Link href="/transactions/new"><a className="flex items-center gap-2"><Plus className="h-4 w-4" /> Tambah Transaksi</a></Link>
        </Button>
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
