import { useState } from "react";
import {
  useListFiscalYears,
  useCreateFiscalYear,
  useUpdateFiscalYear,
  useDeleteFiscalYear,
  getListFiscalYearsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, CalendarRange } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function AdminFiscalYearsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ year: "", label: "", isActive: true });

  const { data: years, isLoading } = useListFiscalYears({
    query: { queryKey: getListFiscalYearsQueryKey() }
  } as any);

  const createYear = useCreateFiscalYear();
  const updateYear = useUpdateFiscalYear();
  const deleteYear = useDeleteFiscalYear();

  const yearList = years as any[] ?? [];

  const openCreate = () => {
    setEditItem(null);
    setForm({ year: "", label: "", isActive: true });
    setDialogOpen(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({ year: String(item.year), label: item.label, isActive: item.isActive });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.year || !form.label) {
      toast({ variant: "destructive", title: "Lengkapi semua field" });
      return;
    }
    const payload = { year: parseInt(form.year), label: form.label, isActive: form.isActive };
    if (editItem) {
      updateYear.mutate({ id: editItem.id, data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListFiscalYearsQueryKey() }); setDialogOpen(false); toast({ title: "Berhasil diperbarui" }); },
        onError: () => toast({ variant: "destructive", title: "Gagal memperbarui" }),
      });
    } else {
      createYear.mutate({ data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListFiscalYearsQueryKey() }); setDialogOpen(false); toast({ title: "Berhasil ditambahkan" }); },
        onError: () => toast({ variant: "destructive", title: "Gagal menambahkan" }),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Hapus tahun anggaran ini?")) return;
    deleteYear.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListFiscalYearsQueryKey() }); toast({ title: "Berhasil dihapus" }); },
      onError: () => toast({ variant: "destructive", title: "Gagal menghapus" }),
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Tahun Anggaran</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Kelola tahun anggaran sistem</p>
        </div>
        <Button data-testid="button-add-fiscal-year" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Tambah
        </Button>
      </div>

      <div className="bg-card rounded-2xl border border-card-border shadow-sm">
        {isLoading ? (
          <div className="p-5 space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
        ) : yearList.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">Belum ada tahun anggaran</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-muted-foreground font-medium">Tahun</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Label</th>
                <th className="text-center p-4 text-muted-foreground font-medium">Status</th>
                <th className="text-center p-4 text-muted-foreground font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {yearList.map((y: any) => (
                <tr key={y.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                  <td className="p-4 font-semibold text-foreground">{y.year}</td>
                  <td className="p-4 text-foreground">{y.label}</td>
                  <td className="p-4 text-center">
                    <Badge variant={y.isActive ? "default" : "secondary"}>{y.isActive ? "Aktif" : "Nonaktif"}</Badge>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(y)} data-testid={`button-edit-year-${y.id}`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(y.id)} data-testid={`button-delete-year-${y.id}`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Tahun Anggaran" : "Tambah Tahun Anggaran"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Tahun</Label>
              <Input data-testid="input-fiscal-year" type="number" placeholder="2025" value={form.year} onChange={(e) => setForm(f => ({ ...f, year: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Label</Label>
              <Input data-testid="input-fiscal-year-label" placeholder="TA 2025" value={form.label} onChange={(e) => setForm(f => ({ ...f, label: e.target.value }))} />
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={form.isActive} onCheckedChange={(v) => setForm(f => ({ ...f, isActive: v }))} />
              <Label>Aktif</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button data-testid="button-save-fiscal-year" onClick={handleSave} disabled={createYear.isPending || updateYear.isPending}>
              {createYear.isPending || updateYear.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
