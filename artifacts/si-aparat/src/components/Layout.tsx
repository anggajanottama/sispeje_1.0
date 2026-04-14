import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ListChecks,
  FileText,
  Archive,
  BarChart2,
  Users,
  CalendarRange,
  Tag,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sub-kegiatan", label: "Sub Kegiatan", icon: ListChecks },
  { href: "/transactions", label: "Transaksi", icon: FileText },
  { href: "/archives", label: "Arsip Digital", icon: Archive },
  { href: "/reports", label: "Laporan", icon: BarChart2 },
];

const adminItems = [
  { href: "/admin/fiscal-years", label: "Tahun Anggaran", icon: CalendarRange },
  { href: "/admin/sub-kegiatan", label: "Sub Kegiatan", icon: Activity },
  { href: "/admin/predefined-items", label: "Jenis Belanja", icon: Tag },
  { href: "/admin/users", label: "Pengguna", icon: Users },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, activeFiscalYearId, setActiveFiscalYearId } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const queryClient = useQueryClient();
  const logout = useLogout();

  const handleLogout = async () => {
    await logout.mutateAsync({});
    setActiveFiscalYearId(null);
    queryClient.clear();
    setLocation("/login");
  };

  const isActive = (href: string) => location === href || location.startsWith(href + "/");

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
        data-testid="sidebar"
      >
        {/* Logo/Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="Logo" className="h-9 w-9 rounded-lg object-cover flex-shrink-0" />
            <div>
              <h1 className="text-base font-bold text-foreground tracking-tight leading-tight">SISPEJE</h1>
              <p className="text-[10px] text-muted-foreground leading-tight">BKPSDM Pamekasan</p>
            </div>
          </div>
          <button
            className="lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Year indicator */}
        {activeFiscalYearId && (
          <div className="mx-4 mt-4 px-3 py-2 rounded-xl bg-primary/10 border border-primary/20">
            <p className="text-xs text-primary font-medium">Tahun Aktif</p>
            <p className="text-sm font-semibold text-foreground">{activeFiscalYearId}</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Menu Utama</p>
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <a
                data-testid={`nav-${label.toLowerCase().replace(/\s/g, "-")}`}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  isActive(href)
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {label}
              </a>
            </Link>
          ))}

          {user?.role === "admin" && (
            <>
              <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-6 mb-2">Administrasi</p>
              {adminItems.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href}>
                  <a
                    data-testid={`nav-admin-${label.toLowerCase().replace(/\s/g, "-")}`}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                      isActive(href)
                        ? "bg-primary text-white shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    {label}
                  </a>
                </Link>
              ))}
            </>
          )}
        </nav>

        {/* User section */}
        <div className="px-3 py-4 border-t border-sidebar-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                data-testid="user-menu-trigger"
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-all duration-200 text-left"
              >
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-primary">
                    {user?.fullName?.charAt(0) ?? "U"}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{user?.fullName}</p>
                  <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <a data-testid="menu-settings" className="flex items-center gap-2 cursor-pointer">
                    <Settings className="h-4 w-4" />
                    Pengaturan
                  </a>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                data-testid="button-logout"
                className="text-destructive focus:text-destructive cursor-pointer"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Keluar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-card border-b border-border">
          <button
            data-testid="button-mobile-menu"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-base font-bold">SISPEJE</h1>
          <div className="w-5" />
        </header>

        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
