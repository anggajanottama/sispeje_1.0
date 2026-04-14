import { useRoute, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  useGetSubKegiatan,
  useListTransactions,
  useDeleteTransaction,
  getGetSubKegiatanQueryKey,
  getListTransactionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatRupiah, formatPercent, formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Archive, Trash2, FileEdit, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function SubKegiatanDetailPage() {
  const [match, params] = useRoute("/sub-kegiatan/:id");
  const id = params ? parseInt(params.id) : 0;
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: sk, isLoading: skLoading } = useGetSubKegiatan(id, {
    query: { enabled: !!id, queryKey: getGetSubKegiatanQueryKey(id) }
  } as any);

  const { data: txList, isLoading: txLoading } = useListTransactions(
    { subKegiatanId: id },
    { query: { enabled: !!id, queryKey: getListTransactionsQueryKey({ subKegiatanId: id }) } } as any
  );

  const deleteTx = useDeleteTransaction();

  const skData = sk as any;
  const transactions = (txList as any)?.data ?? [];
  const itemBudgets: any[] = skData?.itemBudgets ?? [];

  const handleDeleteTx = (txId: number) => {
    if (!confirm("Hapus transaksi ini?")) return;
    deleteTx.mutate({ id: txId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey({ subKegiatanId: id }) });
        queryClient.invalidateQueries({ queryKey: getGetSubKegiatanQueryKey(id) });
        toast({ title: "Transaksi dihapus" });
      },
      onError: () => toast({ variant: "destructive", title: "Gagal menghapus transaksi" }),
    });
  };

  const utilizationPercent = skData?.utilizationPercent ?? 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/sub-kegiatan")} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            {skLoading ? <Skeleton className="h-7 w-64" /> : skData?.name}
          </h1>
          {skData?.code && <span className="text-xs font-mono text-muted-foreground">{skData.code}</span>}
        </div>
      </div>

      {/* Budget summary cards */}
      {skLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-card rounded-2xl border border-card-border p-5 shadow-sm">
              <p className="text-xs text-muted-foreground font-medium">Pagu Anggaran</p>
              <p className="text-xl font-bold text-foreground mt-1">{formatRupiah(skData?.pagu ?? 0)}</p>
            </div>
            <div className="bg-card rounded-2xl border border-card-border p-5 shadow-sm">
              <p className="text-xs text-muted-foreground font-medium">Realisasi</p>
              <p className="text-xl font-bold text-green-600 mt-1">{formatRupiah(skData?.totalSpent ?? 0)}</p>
              <p className="text-xs text-muted-foreground">{formatPercent(utilizationPercent)} terpakai</p>
            </div>
            <div className="bg-card rounded-2xl border border-card-border p-5 shadow-sm">
              <p className="text-xs text-muted-foreground font-medium">Sisa Anggaran</p>
              <p className={`text-xl font-bold mt-1 ${(skData?.remaining ?? 0) < 0 ? "text-destructive" : "text-foreground"}`}>
                {formatRupiah(skData?.remaining ?? 0)}
              </p>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-card-border p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Serapan Anggaran</span>
              <span className="text-sm font-bold text-primary">{formatPercent(utilizationPercent)}</span>
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
              <div
                data-testid="sk-utilization-bar"
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${Math.min(utilizationPercent, 100)}%`,
                  background: utilizationPercent > 90 ? "hsl(var(--destructive))" : "hsl(var(--primary))",
                }}
              />
            </div>
          </div>
        </>
      )}

      {/* Per-item budget absorption */}
      {!skLoading && itemBudgets.length > 0 && (
        <div className="bg-card rounded-2xl border border-card-border shadow-sm">
          <div className="p-5 border-b border-border">
            <h2 className="font-semibold text-foreground">Serapan Per Jenis Belanja</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Rincian anggaran dan realisasi per item</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-muted-foreground font-medium">Jenis Belanja</th>
                  <th className="text-left p-4 text-muted-foreground font-medium">Kode Rekening</th>
                  <th className="text-right p-4 text-muted-foreground font-medium">Pagu</th>
                  <th className="text-right p-4 text-muted-foreground font-medium">Realisasi</th>
                  <th className="text-right p-4 text-muted-foreground font-medium">Sisa</th>
                  <th className="text-center p-4 text-muted-foreground font-medium">Serapan</th>
                </tr>
              </thead>
              <tbody>
                {itemBudgets.map((item: any) => {
                  const pct = item.utilizationPercent ?? 0;
                  return (
                    <tr key={item.predefinedItemId} className="border-b border-border hover:bg-accent/50 transition-colors">
                      <td className="p-4">
                        <p className="font-medium text-foreground">{item.predefinedItemName}</p>
                        {item.category && <p className="text-xs text-muted-foreground">{item.category}</p>}
                      </td>
                      <td className="p-4 font-mono text-xs text-muted-foreground">{item.kodeRekening || "-"}</td>
                      <td className="p-4 text-right font-medium text-foreground">{formatRupiah(item.pagu)}</td>
                      <td className="p-4 text-right font-medium text-green-600">{formatRupiah(item.totalSpent)}</td>
                      <td className="p-4 text-right font-medium">
                        <span className={item.remaining < 0 ? "text-destructive" : "text-foreground"}>{formatRupiah(item.remaining)}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col items-center gap-1 min-w-[80px]">
                          <span className="text-xs font-semibold text-primary">{formatPercent(pct)}</span>
                          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(pct, 100)}%`,
                                background: pct > 90 ? "hsl(var(--destructive))" : "hsl(var(--primary))",
                              }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transactions table */}
      <div className="bg-card rounded-2xl border border-card-border shadow-sm">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-semibold text-foreground">Daftar Transaksi</h2>
          <Button asChild data-testid="button-add-transaction" size="sm">
            <Link href={`/transactions/new?subKegiatanId=${id}`}>
              <a className="flex items-center gap-2"><Plus className="h-4 w-4" /> Tambah Transaksi</a>
            </Link>
          </Button>
        </div>

        {txLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">Belum ada transaksi</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-muted-foreground font-medium">Tanggal</th>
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
                    <td className="p-4">
                      <span className="font-medium text-foreground">{tx.predefinedItemName}</span>
                    </td>
                    <td className="p-4 text-muted-foreground max-w-[200px] truncate">{tx.description || "-"}</td>
                    <td className="p-4 text-right font-semibold text-foreground whitespace-nowrap">{formatRupiah(tx.amount)}</td>
                    <td className="p-4 text-center">
                      {tx.archiveFileName ? (
                        <a
                          href={`/api/transactions/${tx.id}/archive`}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid={`archive-link-${tx.id}`}
                          className="inline-flex items-center gap-1 text-primary text-xs hover:underline"
                        >
                          <Archive className="h-3.5 w-3.5" />
                          Lihat
                        </a>
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                          <Link href={`/transactions/${tx.id}`}><a><FileEdit className="h-3.5 w-3.5" /></a></Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDeleteTx(tx.id)}
                          data-testid={`button-delete-tx-${tx.id}`}
                        >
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
      </div>
    </div>
  );
}
