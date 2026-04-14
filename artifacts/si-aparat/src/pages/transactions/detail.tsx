import { useRoute, useLocation } from "wouter";
import {
  useGetTransaction,
  getGetTransactionQueryKey,
} from "@workspace/api-client-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Archive, Calendar, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function TransactionDetailPage() {
  const [match, params] = useRoute("/transactions/:id");
  const id = params ? parseInt(params.id) : 0;
  const [, setLocation] = useLocation();

  const { data: tx, isLoading } = useGetTransaction(id, {
    query: { enabled: !!id && !isNaN(id) && id !== 0, queryKey: getGetTransactionQueryKey(id) }
  } as any);

  const txData = tx as any;

  if (!id || id === 0 || isNaN(id)) {
    setLocation("/transactions");
    return null;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/transactions")} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Detail Transaksi</h1>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      ) : !txData ? (
        <div className="bg-card rounded-2xl border border-card-border p-12 text-center">
          <p className="text-muted-foreground">Transaksi tidak ditemukan</p>
        </div>
      ) : (
        <>
          <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm space-y-5">
            <div className="flex items-start justify-between">
              <h2 className="font-semibold text-foreground text-lg">{txData.predefinedItemName}</h2>
              <span className="text-2xl font-bold text-primary">{formatRupiah(txData.amount)}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground font-medium mb-0.5">Sub Kegiatan</p>
                <p className="text-foreground">{txData.subKegiatanName ?? "-"}</p>
              </div>
              <div>
                <p className="text-muted-foreground font-medium mb-0.5">Tanggal Transaksi</p>
                <p className="text-foreground">{formatDate(txData.transactionDate)}</p>
              </div>
              <div>
                <p className="text-muted-foreground font-medium mb-0.5">Dibuat Oleh</p>
                <p className="text-foreground">{txData.createdByName ?? "-"}</p>
              </div>
              <div>
                <p className="text-muted-foreground font-medium mb-0.5">Tanggal Input</p>
                <p className="text-foreground">{formatDate(txData.createdAt)}</p>
              </div>
            </div>

            {txData.description && (
              <div>
                <p className="text-muted-foreground font-medium text-sm mb-0.5">Keterangan</p>
                <p className="text-foreground text-sm">{txData.description}</p>
              </div>
            )}
          </div>

          {txData.archiveFileName ? (
            <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
              <h2 className="font-semibold text-foreground mb-4">Arsip Digital (SPJ)</h2>
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Archive className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{txData.archiveFileName}</p>
                    <p className="text-xs text-muted-foreground">{txData.archiveMimeType}</p>
                  </div>
                </div>
                <a
                  href={`/api/transactions/${txData.id}/archive`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="button-view-archive"
                >
                  <Button variant="outline" size="sm">Lihat Arsip</Button>
                </a>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm text-center">
              <Archive className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
              <p className="text-sm text-muted-foreground">Tidak ada arsip digital</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
