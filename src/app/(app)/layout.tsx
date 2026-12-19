"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import {
  InventoryProvider,
  useInventory,
} from "@/components/providers/InventoryProvider";

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const { criticalCount, userName, userRole, signOut, configured } =
    useInventory();

  return (
    <AppShell
      criticalCount={criticalCount}
      userName={userName}
      userRole={userRole}
      onSignOut={signOut}
    >
      {!configured && (
        <div
          role="alert"
          className="bg-warning/15 border border-warning/40 rounded-lg px-sm py-xs flex flex-wrap items-center justify-between gap-sm"
        >
          <div className="flex items-center gap-xs">
            <span
              className="material-symbols-outlined text-[20px] text-warning"
              aria-hidden="true"
            >
              warning
            </span>
            <span className="font-body text-body-sm text-on-surface">
              Supabase não configurado: adicione{" "}
              <code className="font-mono text-primary">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              e{" "}
              <code className="font-mono text-primary">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              em <code className="font-mono">.env.local</code> e aplique a
              migration SQL.
            </span>
          </div>
        </div>
      )}
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <InventoryProvider>
      <AppLayoutInner>{children}</AppLayoutInner>
    </InventoryProvider>
  );
}
