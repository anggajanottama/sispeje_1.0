import { Switch, Route, Router as WouterRouter, Redirect, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import LoginPage from "@/pages/login";
import SelectYearPage from "@/pages/select-year";
import DashboardPage from "@/pages/dashboard";
import SubKegiatanListPage from "@/pages/sub-kegiatan/index";
import SubKegiatanDetailPage from "@/pages/sub-kegiatan/detail";
import TransactionsPage from "@/pages/transactions/index";
import NewTransactionPage from "@/pages/transactions/new";
import TransactionDetailPage from "@/pages/transactions/detail";
import ArchivesPage from "@/pages/archives";
import ReportsPage from "@/pages/reports";
import SettingsPage from "@/pages/settings";
import AdminFiscalYearsPage from "@/pages/admin/fiscal-years";
import AdminSubKegiatanPage from "@/pages/admin/sub-kegiatan";
import AdminPredefinedItemsPage from "@/pages/admin/predefined-items";
import AdminUsersPage from "@/pages/admin/users";
import { Skeleton } from "@/components/ui/skeleton";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-muted-foreground">404</h1>
        <p className="text-foreground font-medium mt-2">Halaman tidak ditemukan</p>
      </div>
    </div>
  );
}

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== "admin") {
    return (
      <div className="p-6 text-center">
        <p className="text-destructive font-medium">Akses ditolak. Halaman ini hanya untuk Admin.</p>
      </div>
    );
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { user, isLoading, activeFiscalYearId } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="space-y-3 w-64">
          <Skeleton className="h-8 w-full rounded-xl" />
          <Skeleton className="h-4 w-3/4 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user && location !== "/login") {
    return <Redirect to="/login" />;
  }

  if (user && !activeFiscalYearId && location !== "/select-year" && location !== "/login") {
    return <Redirect to="/select-year" />;
  }

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/select-year" component={SelectYearPage} />
      <Route path="/dashboard">
        <Layout><DashboardPage /></Layout>
      </Route>
      <Route path="/sub-kegiatan/:id">
        <Layout><SubKegiatanDetailPage /></Layout>
      </Route>
      <Route path="/sub-kegiatan">
        <Layout><SubKegiatanListPage /></Layout>
      </Route>
      <Route path="/transactions/new">
        <Layout><NewTransactionPage /></Layout>
      </Route>
      <Route path="/transactions/:id">
        <Layout><TransactionDetailPage /></Layout>
      </Route>
      <Route path="/transactions">
        <Layout><TransactionsPage /></Layout>
      </Route>
      <Route path="/archives">
        <Layout><ArchivesPage /></Layout>
      </Route>
      <Route path="/reports">
        <Layout><ReportsPage /></Layout>
      </Route>
      <Route path="/settings">
        <Layout><SettingsPage /></Layout>
      </Route>
      <Route path="/admin/fiscal-years">
        <Layout><AdminGuard><AdminFiscalYearsPage /></AdminGuard></Layout>
      </Route>
      <Route path="/admin/sub-kegiatan">
        <Layout><AdminGuard><AdminSubKegiatanPage /></AdminGuard></Layout>
      </Route>
      <Route path="/admin/predefined-items">
        <Layout><AdminGuard><AdminPredefinedItemsPage /></AdminGuard></Layout>
      </Route>
      <Route path="/admin/users">
        <Layout><AdminGuard><AdminUsersPage /></AdminGuard></Layout>
      </Route>
      <Route path="/">
        {user ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
