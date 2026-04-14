import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  useListSubKegiatan,
  useListPredefinedItems,
  useGetSubKegiatan,
  useCreateTransaction,
  getListSubKegiatanQueryKey,
  getListPredefinedItemsQueryKey,
  getGetSubKegiatanQueryKey,
  getListTransactionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Upload, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function NewTransactionPage() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const searchParams = new URLSearchParams(search);
  const preselectedSkId = searchParams.get("subKegiatanId");

  const { activeFiscalYearId } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [subKegiatanId, setSubKegiatanId] = useState(preselectedSkId ?? "");
  const [predefinedItemId, setPredefinedItemId] = useState("");
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split("T")[0]);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [archiveFile, setArchiveFile] = useState<File | null>(null);

  const skParams = activeFiscalYearId ? { fiscalYearId: activeFiscalYearId } : {};
  const { data: subKegiatanList } = useListSubKegiatan(skParams, {
    query: { queryKey: getListSubKegiatanQueryKey(skParams) }
  } as any);

  const { data: predefinedItems } = useListPredefinedItems({}, {
    query: { queryKey: getListPredefinedItemsQueryKey({}) }
  } as any);

  const selectedSkId = subKegiatanId ? parseInt(subKegiatanId) : 0;
  const { data: selectedSk } = useGetSubKegiatan(selectedSkId, {
    query: { enabled: !!selectedSkId, queryKey: getGetSubKegiatanQueryKey(selectedSkId) }
  } as any);

  const createTx = useCreateTransaction();

  const skData = selectedSk as any;
  const remaining = skData ? (skData.remaining ?? skData.pagu) : null;
  const amountNum = parseFloat(amount) || 0;
  const willExceed = remaining !== null && amountNum > remaining;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subKegiatanId || !predefinedItemId || !transactionDate || !amount) {
      toast({ variant: "destructive", title: "Lengkapi semua field wajib" });
      return;
    }

    const formData = new FormData();
    formData.append("subKegiatanId", subKegiatanId);
    formData.append("predefinedItemId", predefinedItemId);
    formData.append("transactionDate", transactionDate);
    formData.append("amount", amount);
    formData.append("description", description);
    if (archiveFile) formData.append("archiveFile", archiveFile);

    createTx.mutate({ data: formData as any }, {
      onSuccess: (tx: any) => {
        queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey({ subKegiatanId: selectedSkId }) });
        queryClient.invalidateQueries({ queryKey: getGetSubKegiatanQueryKey(selectedSkId) });
        toast({ title: "Transaksi berhasil ditambahkan" });
        setLocation(`/sub-kegiatan/${subKegiatanId}`);
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Gagal", description: err?.response?.data?.message ?? "Terjadi kesalahan" });
      },
    });
  };

  const skList = subKegiatanList as any[] ?? [];
  const itemList = predefinedItems as any[] ?? [];

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => history.back()} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Tambah Transaksi</h1>
          <p className="text-muted-foreground text-sm">Input belanja dan arsip SPJ</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm space-y-5">
          <h2 className="font-semibold text-foreground">Detail Transaksi</h2>

          <div className="space-y-2">
            <Label htmlFor="subKegiatan">Sub Kegiatan <span className="text-destructive">*</span></Label>
            <Select value={subKegiatanId} onValueChange={setSubKegiatanId}>
              <SelectTrigger data-testid="select-sub-kegiatan" id="subKegiatan">
                <SelectValue placeholder="Pilih sub kegiatan" />
              </SelectTrigger>
              <SelectContent>
                {skList.map((sk: any) => (
                  <SelectItem key={sk.id} value={String(sk.id)}>
                    {sk.code} - {sk.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {skData && (
              <div className={`flex items-center gap-2 text-xs p-3 rounded-xl ${willExceed ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
                <Info className="h-3.5 w-3.5 flex-shrink-0" />
                <span>
                  Pagu: {formatRupiah(skData.pagu)} | Realisasi: {formatRupiah(skData.totalSpent ?? 0)} | Sisa: <strong>{formatRupiah(remaining ?? 0)}</strong>
                  {willExceed && " — Melebihi sisa anggaran!"}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="predefinedItem">Jenis Belanja <span className="text-destructive">*</span></Label>
            <Select value={predefinedItemId} onValueChange={setPredefinedItemId}>
              <SelectTrigger data-testid="select-predefined-item" id="predefinedItem">
                <SelectValue placeholder="Pilih jenis belanja" />
              </SelectTrigger>
              <SelectContent>
                {itemList.map((item: any) => (
                  <SelectItem key={item.id} value={String(item.id)}>
                    {item.category ? `[${item.category}] ` : ""}{item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="txDate">Tanggal <span className="text-destructive">*</span></Label>
              <Input
                id="txDate"
                data-testid="input-transaction-date"
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Jumlah (Rp) <span className="text-destructive">*</span></Label>
              <Input
                id="amount"
                data-testid="input-amount"
                type="number"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`bg-muted/50 ${willExceed ? "border-destructive" : ""}`}
                min="0"
              />
              {amount && <p className="text-xs text-muted-foreground">{formatRupiah(amountNum)}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Keterangan</Label>
            <Textarea
              id="description"
              data-testid="input-description"
              placeholder="Deskripsi transaksi (opsional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-muted/50 resize-none"
              rows={3}
            />
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-foreground">Arsip Digital (SPJ)</h2>
          <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
            <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground mb-3">Upload file PDF, JPG, atau PNG (max 10MB)</p>
            <input
              type="file"
              id="archiveFile"
              data-testid="input-archive-file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => setArchiveFile(e.target.files?.[0] ?? null)}
            />
            <Button variant="outline" size="sm" type="button" onClick={() => document.getElementById("archiveFile")?.click()}>
              Pilih File
            </Button>
            {archiveFile && (
              <p className="text-sm text-primary mt-3 font-medium">{archiveFile.name}</p>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => history.back()} className="flex-1">
            Batal
          </Button>
          <Button type="submit" data-testid="button-submit-transaction" className="flex-1" disabled={createTx.isPending}>
            {createTx.isPending ? "Menyimpan..." : "Simpan Transaksi"}
          </Button>
        </div>
      </form>
    </div>
  );
}
