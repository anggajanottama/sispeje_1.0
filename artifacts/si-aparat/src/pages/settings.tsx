import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, User, CalendarRange } from "lucide-react";
import { useListFiscalYears, useSelectYear, getListFiscalYearsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { user, activeFiscalYearId, setActiveFiscalYearId } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: years } = useListFiscalYears({ query: { queryKey: getListFiscalYearsQueryKey() } } as any);
  const selectYear = useSelectYear();
  const yearList = years as any[] ?? [];
  const activeYear = yearList.find((y: any) => y.id === activeFiscalYearId);

  const handleChangeYear = (yearId: number) => {
    selectYear.mutate({ data: { fiscalYearId: yearId } }, {
      onSuccess: () => {
        setActiveFiscalYearId(yearId);
        queryClient.invalidateQueries();
        toast({ title: "Tahun anggaran berhasil diubah" });
      },
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Pengaturan</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Profil dan preferensi akun</p>
      </div>

      <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">{user?.fullName}</h2>
            <p className="text-muted-foreground text-sm">@{user?.username}</p>
            <Badge variant={user?.role === "admin" ? "default" : "secondary"} className="mt-1 capitalize">
              {user?.role === "admin" && <Shield className="h-3 w-3 mr-1" />}
              {user?.role}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-muted/50">
            <p className="text-muted-foreground font-medium mb-1">Username</p>
            <p className="text-foreground font-mono">{user?.username}</p>
          </div>
          <div className="p-4 rounded-xl bg-muted/50">
            <p className="text-muted-foreground font-medium mb-1">Role</p>
            <p className="text-foreground capitalize">{user?.role}</p>
          </div>
          <div className="p-4 rounded-xl bg-muted/50">
            <p className="text-muted-foreground font-medium mb-1">Status Akun</p>
            <p className="text-foreground">{user?.isActive ? "Aktif" : "Nonaktif"}</p>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-card-border p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <CalendarRange className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-foreground">Tahun Anggaran Aktif</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Saat ini aktif: <strong className="text-foreground">{activeYear?.label ?? "Belum dipilih"}</strong>
        </p>
        <div className="space-y-2">
          {yearList.filter((y: any) => y.isActive).map((y: any) => (
            <button
              key={y.id}
              data-testid={`year-option-${y.id}`}
              onClick={() => handleChangeYear(y.id)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${activeFiscalYearId === y.id ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/50 hover:bg-accent text-foreground"}`}
            >
              <span className="font-medium">{y.label}</span>
              {activeFiscalYearId === y.id && <Badge>Aktif</Badge>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
