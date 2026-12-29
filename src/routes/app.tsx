import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Award,
  ClipboardList,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Scale,
  Target as TargetIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BrandLockup } from "@/components/target/brand";
import { initials, signOut, useSession } from "@/lib/use-session";
import { TargetDataProvider } from "@/lib/target-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

const nav = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/metas", label: "Metas", icon: TargetIcon },
  { to: "/app/lancamentos", label: "Lançamentos", icon: ClipboardList },
  { to: "/app/premiacao", label: "Premiação", icon: Award },
  { to: "/app/regras", label: "Regras de Premiação", icon: Scale },
] as const;

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-1">
      {nav.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: "exact" in item ? item.exact : false }}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          activeProps={{
            className:
              "bg-sidebar-accent text-sidebar-accent-foreground border-l-2 border-sidebar-primary",
          }}
        >
          <item.icon className="size-4 shrink-0" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function AppLayout() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/" });
  }, [loading, user, navigate]);

  async function sair() {
    await signOut();
    navigate({ to: "/" });
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!user) return null;

  const nome = user.nome;

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-sidebar p-4 lg:flex">
        <div className="px-1 py-2">
          <BrandLockup onDark />
        </div>
        <div className="mt-6 flex-1">
          <NavItems />
        </div>
        <div className="rounded-lg bg-sidebar-accent/60 p-3">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
              {initials(nome)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-sidebar-foreground">{nome}</p>
              <p className="truncate text-xs text-sidebar-foreground/60">{user?.email ?? "—"}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="mt-2 w-full justify-start text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={sair}
          >
            <LogOut className="mr-2 size-4" /> Sair
          </Button>
        </div>
      </aside>

      <div className="lg:pl-64">
        {/* Cabeçalho */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Abrir menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-sidebar p-4">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <BrandLockup onDark />
                <div className="mt-6">
                  <NavItems onNavigate={() => setOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
            <div className="lg:hidden">
              <p className="text-sm font-extrabold tracking-[0.14em]">TARGET</p>
              <p className="text-[10px] text-muted-foreground">Gestão de Metas e Performance</p>
            </div>
            <p className="hidden text-sm font-semibold text-muted-foreground lg:block">
              Gestão de Metas e Performance
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-dark">
              {initials(nome)}
            </span>
            <Button variant="ghost" size="icon" onClick={sair} aria-label="Sair" className="lg:hidden">
              <LogOut className="size-5" />
            </Button>
          </div>
        </header>

        <main className={cn("mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8")}>
          <TargetDataProvider>
            <Outlet />
          </TargetDataProvider>
        </main>
      </div>
    </div>
  );
}
