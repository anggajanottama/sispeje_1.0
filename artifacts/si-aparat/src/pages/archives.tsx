import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  useListTransactions,
  useListSubKegiatan,
  getListTransactionsQueryKey,
  getListSubKegiatanQueryKey,
} from "@workspace/api-client-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Archive, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ArchivesPage() {
  const { activeFiscalYearId } = useAuth();
  const [filterSkId, setFilterSkId] = useState<string>("all");

  const skParams = activeFiscalYearId ? { fiscalYearId: activeFiscalYearId } : {};
  const { data: skList } = useListSubKegiatan(skParams, {
    query: { queryKey: getListSubKegiatanQueryKey(skParams) }
  } as any);

  const txParams = {
    fiscalYearId: activeFiscalYearId ?? undefined,
    subKegiatanId: filterSkId && filterSkId !== "all" ? parseInt(filterSkId) : undefined,
    limit: 100,
  };
  const { data: txList, isLoading } = useListTransactions(txParams, {
    query: { queryKey: getListTransactionsQueryKey(txParams) }
  } as any);

  const allTx = ((txList as any)?.data ?? []) as any[];
  const withArchive = allTx.filter((tx: any) => tx.archiveFileName);
  const skData = skList as any[] ?? [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Arsip Digital</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Dokumen SPJ yang terunggah</p>
        </div>
        <Select value={filterSkId} onValueChange={setFilterSkId}>
          <SelectTrigger data-testid="filter-sub-kegiatan" className="w-56">
            <SelectValue placeholder="Semua Sub Kegiatan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Sub Kegiatan</SelectItem>
            {skData.map((sk: any) => (
              <SelectItem key={sk.id} value={String(sk.id)}>{sk.code} - {sk.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}
        </div>
      ) : withArchive.length === 0 ? (
        <div className="bg-card rounded-2xl border border-card-border p-12 text-center">
          <Archive className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">Belum ada arsip digital</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{withArchive.length} arsip ditemukan</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {withArchive.map((tx: any) => (
              <div
                key={tx.id}
                data-testid={`archive-card-${tx.id}`}
                className="bg-card rounded-2xl border border-card-border p-5 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Archive className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm truncate">{tx.archiveFileName}</p>
                    <p className="text-xs text-muted-foreground">{tx.archiveMimeType}</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Jenis Belanja:</span>
                    <span className="text-foreground font-medium truncate max-w-[60%] text-right">{tx.predefinedItemName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sub Kegiatan:</span>
                    <span className="text-foreground font-medium truncate max-w-[60%] text-right">{tx.subKegiatanName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tanggal:</span>
                    <span className="text-foreground">{formatDate(tx.transactionDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Jumlah:</span>
                    <span className="text-foreground font-semibold">{formatRupiah(tx.amount)}</span>
                  </div>
                </div>

                <a
                  href={`/api/transactions/${tx.id}/archive`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`archive-view-${tx.id}`}
                  className="mt-4 flex items-center gap-2 text-primary text-sm hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Lihat Arsip
                </a>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
