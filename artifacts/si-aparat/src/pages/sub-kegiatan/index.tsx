import { useAuth } from "@/contexts/AuthContext";
import {
  useListSubKegiatan,
  getListSubKegiatanQueryKey,
  useDeleteSubKegiatan,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { formatRupiah, formatPercent } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, ChevronRight, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SubKegiatanListPage() {
  const { activeFiscalYearId, user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const params = activeFiscalYearId ? { fiscalYearId: activeFiscalYearId } : {};

  const { data: items, isLoading } = useListSubKegiatan(params, {
    query: { queryKey: getListSubKegiatanQueryKey(params) }
  } as any);

  const deleteItem = useDeleteSubKegiatan();

  const skList = items as any[] ?? [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Sub Kegiatan</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Daftar sub kegiatan tahun anggaran aktif</p>
        </div>
        {user?.role === "admin" && (
          <Button asChild data-testid="button-add-sub-kegiatan">
            <Link href="/admin/sub-kegiatan">
              <a className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Kelola Sub Kegiatan
              </a>
            </Link>
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : skList.length === 0 ? (
        <div className="bg-card rounded-2xl border border-card-border p-12 text-center">
          <p className="text-muted-foreground">Belum ada sub kegiatan untuk tahun ini</p>
          {user?.role === "admin" && (
            <Button className="mt-4" asChild>
              <Link href="/admin/sub-kegiatan"><a>Tambah Sub Kegiatan</a></Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {skList.map((sk: any) => (
            <Link key={sk.id} href={`/sub-kegiatan/${sk.id}`}>
              <a
                data-testid={`sk-row-${sk.id}`}
                className="block bg-card rounded-2xl border border-card-border p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono bg-primary/10 text-primary px-2 py-0.5 rounded-lg">{sk.code}</span>
                    </div>
                    <h3 className="font-semibold text-foreground mt-1.5 truncate">{sk.name}</h3>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm">
                      <span className="text-muted-foreground">Pagu: <span className="font-medium text-foreground">{formatRupiah(parseFloat(sk.pagu))}</span></span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 ml-4 mt-1" />
                </div>
              </a>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
