import { useState } from "react";
import {
  useListUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  getListUsersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ username: "", password: "", fullName: "", role: "operator", isActive: true });

  const { data: users, isLoading } = useListUsers({ query: { queryKey: getListUsersQueryKey() } } as any);
  const userList = users as any[] ?? [];

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const openCreate = () => {
    setEditItem(null);
    setForm({ username: "", password: "", fullName: "", role: "operator", isActive: true });
    setDialogOpen(true);
  };

  const openEdit = (u: any) => {
    setEditItem(u);
    setForm({ username: u.username, password: "", fullName: u.fullName, role: u.role, isActive: u.isActive });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.fullName || (!editItem && (!form.username || !form.password))) {
      toast({ variant: "destructive", title: "Lengkapi semua field wajib" });
      return;
    }
    if (editItem) {
      const payload: any = { fullName: form.fullName, role: form.role, isActive: form.isActive };
      if (form.password) payload.password = form.password;
      updateUser.mutate({ id: editItem.id, data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() }); setDialogOpen(false); toast({ title: "Berhasil diperbarui" }); },
        onError: () => toast({ variant: "destructive", title: "Gagal" }),
      });
    } else {
      createUser.mutate({ data: { username: form.username, password: form.password, fullName: form.fullName, role: form.role as any } }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() }); setDialogOpen(false); toast({ title: "Pengguna berhasil ditambahkan" }); },
        onError: () => toast({ variant: "destructive", title: "Gagal" }),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Hapus pengguna ini?")) return;
    deleteUser.mutate({ id }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() }); toast({ title: "Pengguna dihapus" }); },
      onError: () => toast({ variant: "destructive", title: "Gagal menghapus" }),
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Pengguna</h1>
          <p className="text-muted-foreground text-sm">Kelola akun pengguna sistem</p>
        </div>
        <Button data-testid="button-add-user" onClick={openCreate}><Plus className="h-4 w-4 mr-2" />Tambah Pengguna</Button>
      </div>

      <div className="bg-card rounded-2xl border border-card-border shadow-sm">
        {isLoading ? (
          <div className="p-5 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
        ) : userList.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">Belum ada pengguna</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-muted-foreground font-medium">Nama</th>
                <th className="text-left p-4 text-muted-foreground font-medium">Username</th>
                <th className="text-center p-4 text-muted-foreground font-medium">Role</th>
                <th className="text-center p-4 text-muted-foreground font-medium">Status</th>
                <th className="text-center p-4 text-muted-foreground font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {userList.map((u: any) => (
                <tr key={u.id} data-testid={`user-row-${u.id}`} className="border-b border-border hover:bg-accent/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary flex-shrink-0">
                        {u.fullName?.charAt(0)}
                      </div>
                      <span className="font-medium text-foreground">{u.fullName}</span>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground font-mono">{u.username}</td>
                  <td className="p-4 text-center">
                    <Badge variant={u.role === "admin" ? "default" : "secondary"} className="capitalize">
                      {u.role === "admin" && <Shield className="h-3 w-3 mr-1" />}
                      {u.role}
                    </Badge>
                  </td>
                  <td className="p-4 text-center">
                    <Badge variant={u.isActive ? "default" : "destructive"}>{u.isActive ? "Aktif" : "Nonaktif"}</Badge>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(u)} data-testid={`button-edit-user-${u.id}`}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(u.id)} data-testid={`button-delete-user-${u.id}`}><Trash2 className="h-3.5 w-3.5" /></Button>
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
          <DialogHeader><DialogTitle>{editItem ? "Edit Pengguna" : "Tambah Pengguna"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input data-testid="input-user-fullname" placeholder="Nama lengkap" value={form.fullName} onChange={(e) => setForm(f => ({ ...f, fullName: e.target.value }))} />
            </div>
            {!editItem && (
              <div className="space-y-2">
                <Label>Username *</Label>
                <Input data-testid="input-user-username" placeholder="Username" value={form.username} onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))} />
              </div>
            )}
            <div className="space-y-2">
              <Label>{editItem ? "Password Baru (kosongkan jika tidak diubah)" : "Password *"}</Label>
              <Input data-testid="input-user-password" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Role *</Label>
              <Select value={form.role} onValueChange={(v) => setForm(f => ({ ...f, role: v }))}>
                <SelectTrigger data-testid="select-user-role"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="operator">Operator</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {editItem && (
              <div className="flex items-center gap-3">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm(f => ({ ...f, isActive: v }))} />
                <Label>Akun Aktif</Label>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button data-testid="button-save-user" onClick={handleSave} disabled={createUser.isPending || updateUser.isPending}>
              {createUser.isPending || updateUser.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
