import { useState } from "react";
import {
  useListPredefinedItems,
  useCreatePredefinedItem,
  useUpdatePredefinedItem,
  useDeletePredefinedItem,
  getListPredefinedItemsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function AdminPredefinedItemsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ name: "", kodeRekening: "", description: "", category: "" });

  const { data: items, isLoading } = useListPredefinedItems({}, {
    query: { queryKey: getListPredefinedItemsQueryKey({}) }
  } as any);

  const createItem = useCreatePredefinedItem();
  const updateItem = useUpdatePredefinedItem();
  const deleteItem = useDeletePredefinedItem();

  const itemList = items as any[] ?? [];

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: "", kodeRekening: "", description: "", category: "" });
    setDialogOpen(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({ name: item.name, kodeRekening: item.kodeRekening ?? "", description: item.description ?? "", category: item.category ?? "" });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name) { toast({ variant: "destructive", title: "Nama harus diisi" }); return; }
    const payload = { name: form.name, kodeRekening: form.kodeRekening || undefined, description: form.description || undefined, category: form.category || undefined };
    if (editItem) {
      updateItem.mutate({ id: editItem.id, data: payload as any }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListPredefinedItemsQueryKey({}) }); setDialogOpen(false); toast({ title: "Berhasil diperbarui" }); },
        onError: () => toast({ variant: "destructive", title: "Gagal" }),
      });
    } else {
      createItem.mutate({ data: payload as any }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListPredefinedItemsQueryKey({}) }); setDialogOpen(false); toast({ title: "Berhasil ditambahkan" }); },
        onError: () => toast({ variant: "destructive", title: "Gagal" }),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Hapus jenis belanja ini?")) return;
    deleteItem.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListPredefinedItemsQueryKey({}) }); toast({ title: "Berhasil dihapus" }); },
      onError: () => toast({ variant: "destructive", title: "Gagal menghapus" }),
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Jenis Belanja</h1>
          <p className="text-muted-foreground text-sm">Daftar predefined item untuk transaksi</p>
        </div>
        <Button data-testid="button-add-item" onClick={openCreate}><Plus className="h-4 w-4 mr-2" />Tambah</Button>
      </div>

      <div className="bg-card rounded-2xl border border-card-border shadow-sm">
        {isLoading ? (
          <div className="p-5 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
        ) : itemList.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">Belum ada jenis belanja</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-muted-foreground font-medium">Nama</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Kode Rekening</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Kategori</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Deskripsi</th>
                <th className="text-center p-4 text-muted-foreground font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {itemList.map((item: any) => (
                <tr key={item.id} data-testid={`item-row-${item.id}`} className="border-b border-border hover:bg-accent/50 transition-colors">
                  <td className="p-4 font-medium text-foreground">{item.name}</td>
                  <td className="p-4 font-mono text-xs text-muted-foreground">{item.kodeRekening || "-"}</td>
                  <td className="p-4">
                    {item.category ? <Badge variant="secondary" className="text-xs">{item.category}</Badge> : <span className="text-muted-foreground">-</span>}
                  </td>
                  <td className="p-4 text-muted-foreground max-w-[250px] truncate">{item.description || "-"}</td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(item)} data-testid={`button-edit-item-${item.id}`}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(item.id)} data-testid={`button-delete-item-${item.id}`}><Trash2 className="h-3.5 w-3.5" /></Button>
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
          <DialogHeader><DialogTitle>{editItem ? "Edit Jenis Belanja" : "Tambah Jenis Belanja"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nama *</Label>
              <Input data-testid="input-item-name" placeholder="Honorarium Narasumber" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Kode Rekening</Label>
                <Input data-testid="input-item-kode-rekening" placeholder="5.1.02.01.01.0003" value={form.kodeRekening} onChange={(e) => setForm(f => ({ ...f, kodeRekening: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Input data-testid="input-item-category" placeholder="Honorarium / ATK / dll" value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Deskripsi</Label>
              <Textarea data-testid="input-item-description" placeholder="Keterangan (opsional)" value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button data-testid="button-save-item" onClick={handleSave} disabled={createItem.isPending || updateItem.isPending}>
              {createItem.isPending || updateItem.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
