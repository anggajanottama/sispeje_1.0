import { useLocation } from "wouter";
import { useListFiscalYears, useSelectYear, getListFiscalYearsQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { CalendarRange, CheckCircle2, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function SelectYearPage() {
  const [, setLocation] = useLocation();
  const { setActiveFiscalYearId, activeFiscalYearId } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: years, isLoading } = useListFiscalYears({
    query: { queryKey: getListFiscalYearsQueryKey() }
  } as any);

  const selectYear = useSelectYear();

  const handleSelect = async (yearId: number) => {
    selectYear.mutate({ data: { fiscalYearId: yearId } }, {
      onSuccess: () => {
        setActiveFiscalYearId(yearId);
        queryClient.invalidateQueries();
        setLocation("/dashboard");
      },
      onError: () => {
        toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat memilih tahun anggaran" });
      },
    });
  };

  const activeYears = (years as any[])?.filter((y: any) => y.isActive) ?? [];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <CalendarRange className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Pilih Tahun Anggaran</h1>
          <p className="text-muted-foreground text-sm mt-1">Pilih tahun anggaran yang akan dikelola</p>
        </div>

        <div className="bg-card rounded-2xl border border-card-border p-6 shadow-md space-y-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))
          ) : activeYears.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">Tidak ada tahun anggaran aktif</p>
          ) : (
            activeYears.map((year: any) => (
              <button
                key={year.id}
                data-testid={`year-option-${year.id}`}
                onClick={() => handleSelect(year.id)}
                disabled={selectYear.isPending}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-border hover:border-primary/50 hover:bg-accent transition-all duration-200 text-left group"
              >
                <div>
                  <p className="font-semibold text-foreground">{year.label}</p>
                  <p className="text-sm text-muted-foreground">Tahun {year.year}</p>
                </div>
                {activeFiscalYearId === year.id ? (
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30 group-hover:border-primary transition-colors" />
                )}
              </button>
            ))
          )}
        </div>

        <Button
          variant="ghost"
          className="w-full mt-4 text-muted-foreground"
          onClick={() => setLocation("/login")}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Keluar
        </Button>
      </div>
    </div>
  );
}
