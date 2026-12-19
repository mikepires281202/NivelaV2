"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { getInitials } from "@/lib/formatters";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  showCriticalBadge?: boolean;
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/mercadorias", label: "Mercadorias", icon: "category" },
  {
    href: "/estoque",
    label: "Estoque",
    icon: "inventory_2",
    showCriticalBadge: true,
  },
  { href: "/movimentacoes", label: "Movimentações", icon: "swap_horiz" },
  { href: "/fornecedores", label: "Fornecedores", icon: "local_shipping" },
  { href: "/relatorios", label: "Relatórios", icon: "analytics" },
];

export interface AppShellProps {
  children: React.ReactNode;
  criticalCount?: number;
  userName?: string;
  userRole?: string;
  onSignOut?: () => Promise<void> | void;
}

export function AppShell({
  children,
  criticalCount = 0,
  userName = "Marina Costa",
  userRole = "Operações · Matriz SP",
  onSignOut,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    if (onSignOut) {
      await onSignOut();
    } else {
      router.push("/login");
    }
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-lg">
        {/* Brand */}
        <div className="flex items-center justify-between px-sm pt-xs">
          <Link
            href="/dashboard"
            className="font-headline text-headline-lg text-on-surface tracking-tight hover:text-primary transition-colors"
          >
            NIVELA
          </Link>
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-muted hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Navegação principal" className="flex flex-col gap-xs">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center justify-between gap-sm px-sm py-xs rounded font-label text-label-lg transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "text-muted hover:text-on-surface hover:bg-surface-header"
                }`}
              >
                <span className="flex items-center gap-sm">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                {item.showCriticalBadge && criticalCount > 0 && (
                  <Badge
                    variant="numeric"
                    aria-label={`${criticalCount} itens críticos`}
                  >
                    {criticalCount}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Footer */}
      <div className="pt-sm border-t border-border/50 flex items-center justify-between gap-xs px-xs">
        <div className="flex items-center gap-sm min-w-0">
          <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center font-label text-label-sm text-on-secondary shrink-0">
            {getInitials(userName)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-lg text-on-surface truncate">
              {userName}
            </span>
            <span className="font-body text-label-sm text-muted truncate">
              {userRole}
            </span>
          </div>
        </div>
        <button
          type="button"
          title="Sair da conta"
          aria-label="Sair da conta"
          onClick={handleSignOut}
          className="inline-flex items-center justify-center w-8 h-8 rounded text-muted hover:text-error hover:bg-surface-header transition-colors cursor-pointer shrink-0"
        >
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            logout
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-30 h-14 bg-surface border-b border-border px-sm flex items-center justify-between">
        <Link
          href="/dashboard"
          className="font-headline text-headline-md text-on-surface tracking-tight"
        >
          NIVELA
        </Link>
        <button
          type="button"
          aria-label="Abrir menu"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center justify-center w-9 h-9 rounded text-on-surface hover:bg-surface-header"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-background/80"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="w-64 h-full bg-surface border-r border-border p-sm">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-surface border-r border-border min-h-screen flex-col p-sm sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-md sm:p-lg pt-20 lg:pt-lg flex flex-col gap-md">
        {children}
      </main>
    </div>
  );
}
