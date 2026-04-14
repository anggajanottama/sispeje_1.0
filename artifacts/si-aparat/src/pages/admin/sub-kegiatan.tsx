import { useState } from "react";
import {
  useListSubKegiatan,
  useListFiscalYears,
  useListPredefinedItems,
  useCreateSubKegiatan,
  useUpdateSubKegiatan,
  useDeleteSubKegiatan,
  getListSubKegiatanQueryKey,
  getListFiscalYearsQueryKey,
  getListPredefinedItemsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, List } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function AdminSubKegiatanPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { activeFiscalYearId } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [filterYearId, setFilterYearId] = useState(activeFiscalYearId ? String(activeFiscalYearId) : "all");
  const [form, setForm] = useState({ fiscalYearId: "", code: "", name: "", description: "", pagu: "" });

  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
  const [budgetSk, setBudgetSk] = useState<any>(null);
  const [itemBudgets, setItemBudgets] = useState<Record<number, string>>({});
  const [savingBudgets, setSavingBudgets] = useState(false);

  const { data: years } = useListFiscalYears({ query: { queryKey: getListFiscalYearsQueryKey() } } as any);
  const yearList = years as any[] ?? [];

  const { data: predefinedItemsData } = useListPredefinedItems({}, {
    query: { queryKey: getListPredefinedItemsQueryKey({}) }
  } as any);
  const predefinedItems = predefinedItemsData as any[] ?? [];

  const skParams = filterYearId && filterYearId !== "all" ? { fiscalYearId: parseInt(filterYearId) } : {};
  const { data: skList, isLoading } = useListSubKegiatan(skParams, { query: { queryKey: getListSubKegiatanQueryKey(skParams) } } as any);
  const items = skList as any[] ?? [];

  const createSk = useCreateSubKegiatan();
  const updateSk = useUpdateSubKegiatan();
  const deleteSk = useDeleteSubKegiatan();

  const openCreate = () => {
    setEditItem(null);
    setForm({ fiscalYearId: filterYearId !== "all" ? filterYearId : "", code: "", name: "", description: "", pagu: "" });
    setDialogOpen(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({ fiscalYearId: String(item.fiscalYearId), code: item.code, name: item.name, description: item.description ?? "", pagu: String(item.pagu) });
    setDialogOpen(true);
  };

  const openBudgetDialog = async (sk: any) => {
    setBudgetSk(sk);
    // Load existing budgets
    const res = await fetch(`/api/sub-kegiatan/${sk.id}`);
    const data = await res.json();
    const existing: Record<number, string> = {};
    for (const b of data.itemBudgets ?? []) {
      existing[b.predefinedItemId] = String(b.pagu);
    }
    setItemBudgets(existing);
    setBudgetDialogOpen(true);
  };

  const handleSaveBudgets = async () => {
    setSavingBudgets(true);
    const budgets = predefinedItems
      .filter(item => itemBudgets[item.id] && parseFloat(itemBudgets[item.id]) > 0)
      .map(item => ({ predefinedItemId: item.id, pagu: parseFloat(itemBudgets[item.id]) }));

    try {
      const res = await fetch(`/api/sub-kegiatan/${budgetSk.id}/budgets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ budgets }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan rincian anggaran");
      queryClient.invalidateQueries({ queryKey: getListSubKegiatanQueryKey(skParams) });
      setBudgetDialogOpen(false);
      toast({ title: "Rincian anggaran berhasil disimpan" });
    } catch (e: any) {
      toast({ variant: "destructive", title: e.message });
    } finally {
      setSavingBudgets(false);
    }
  };

  const handleSave = async () => {
    if (!form.fiscalYearId || !form.code || !form.name) {
      toast({ variant: "destructive", title: "Lengkapi semua field wajib" });
      return;
    }
    const pagu = parseFloat(form.pagu) || 0;
    if (editItem) {
      updateSk.mutate({ id: editItem.id, data: { code: form.code, name: form.name, description: form.description, pagu } }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListSubKegiatanQueryKey(skParams) }); setDialogOpen(false); toast({ title: "Berhasil diperbarui" }); },
        onError: () => toast({ variant: "destructive", title: "Gagal" }),
      });
    } else {
      createSk.mutate({ data: { fiscalYearId: parseInt(form.fiscalYearId), code: form.code, name: form.name, description: form.description, pagu } }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListSubKegiatanQueryKey(skParams) }); setDialogOpen(false); toast({ title: "Berhasil ditambahkan" }); },
        onError: () => toast({ variant: "destructive", title: "Gagal" }),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Hapus sub kegiatan ini?")) return;
    deleteSk.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListSubKegiatanQueryKey(skParams) }); toast({ title: "Berhasil dihapus" }); },
      onError: () => toast({ variant: "destructive", title: "Gagal menghapus" }),
    });
  };

  const totalBudgetPreview = predefinedItems.reduce((acc, item) => {
    const v = parseFloat(itemBudgets[item.id] ?? "0") || 0;
    return acc + v;
  }, 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Kelola Sub Kegiatan</h1>
          <p className="text-muted-foreground text-sm">Atur sub kegiatan dan rincian anggaran</p>
        </div>
        <div className="flex gap-3">
          <Select value={filterYearId} onValueChange={setFilterYearId}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Semua Tahun" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Tahun</SelectItem>
              {yearList.map((y: any) => (
                <SelectItem key={y.id} value={String(y.id)}>{y.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button data-testid="button-add-sk" onClick={openCreate}><Plus className="h-4 w-4 mr-2" />Tambah</Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-card-border shadow-sm overflow-x-auto">
        {isLoading ? (
          <div className="p-5 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">Belum ada sub kegiatan</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-muted-foreground font-medium">Kode</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Nama</th>
                <th className="text-right p-4 text-muted-foreground font-medium">Pagu</th>
                <th className="text-center p-4 text-muted-foreground font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((sk: any) => (
                <tr key={sk.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                  <td className="p-4">
                    <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-lg">{sk.code}</span>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-foreground">{sk.name}</p>
                    {sk.description && <p className="text-xs text-muted-foreground">{sk.description}</p>}
                  </td>
                  <td className="p-4 text-right font-semibold text-foreground">{formatRupiah(parseFloat(sk.pagu))}</td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Rincian Anggaran" onClick={() => openBudgetDialog(sk)} data-testid={`button-budget-sk-${sk.id}`}>
                        <List className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(sk)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(sk.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editItem ? "Edit Sub Kegiatan" : "Tambah Sub Kegiatan"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Tahun Anggaran *</Label>
              <Select value={form.fiscalYearId} onValueChange={(v) => setForm(f => ({ ...f, fiscalYearId: v }))}>
                <SelectTrigger data-testid="select-fiscal-year"><SelectValue placeholder="Pilih tahun" /></SelectTrigger>
                <SelectContent>
                  {yearList.map((y: any) => <SelectItem key={y.id} value={String(y.id)}>{y.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Kode *</Label>
                <Input data-testid="input-sk-code" placeholder="1.02.01" value={form.code} onChange={(e) => setForm(f => ({ ...f, code: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Pagu Total (Rp)</Label>
                <Input data-testid="input-sk-pagu" type="number" placeholder="0 (opsional)" value={form.pagu} onChange={(e) => setForm(f => ({ ...f, pagu: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Nama *</Label>
              <Input data-testid="input-sk-name" placeholder="Nama sub kegiatan" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Keterangan</Label>
              <Textarea data-testid="input-sk-desc" placeholder="Deskripsi (opsional)" value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
            </div>
            <p className="text-xs text-muted-foreground">Setelah menyimpan, gunakan tombol <strong>Rincian Anggaran</strong> untuk mengatur pagu per jenis belanja.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button data-testid="button-save-sk" onClick={handleSave} disabled={createSk.isPending || updateSk.isPending}>
              {createSk.isPending || updateSk.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Per-item budget dialog */}
      <Dialog open={budgetDialogOpen} onOpenChange={setBudgetDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Rincian Anggaran — {budgetSk?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">Isi pagu anggaran per jenis belanja. Kosongkan atau isi 0 untuk tidak menyertakan item tersebut.</p>
            <div className="space-y-2">
              {predefinedItems.map((item: any) => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/30">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.kodeRekening || item.category || "-"}</p>
                  </div>
                  <div className="w-44 flex-shrink-0">
                    <Input
                      type="number"
                      placeholder="0"
                      className="text-right"
                      value={itemBudgets[item.id] ?? ""}
                      onChange={(e) => setItemBudgets(prev => ({ ...prev, [item.id]: e.target.value }))}
                    />
                  </div>
                </div>
              ))}
            </div>
            {totalBudgetPreview > 0 && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
                <span className="text-sm font-semibold text-primary">Total Pagu Rincian</span>
                <span className="text-sm font-bold text-primary">{formatRupiah(totalBudgetPreview)}</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBudgetDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSaveBudgets} disabled={savingBudgets}>
              {savingBudgets ? "Menyimpan..." : "Simpan Rincian"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
