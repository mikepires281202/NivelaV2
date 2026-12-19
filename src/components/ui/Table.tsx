"use client";

import React from "react";

export interface TableShellProps {
  children: React.ReactNode;
  countText?: string;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  footerRight?: React.ReactNode;
}

export function TableShell({
  children,
  countText,
  pageSize,
  onPageSizeChange,
  footerRight,
}: TableShellProps) {
  return (
    <div className="bg-surface border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">{children}</div>
      {(countText || onPageSizeChange || footerRight) && (
        <div className="bg-surface-header/50 border-t border-border px-sm py-xs flex flex-wrap items-center justify-between gap-sm">
          <span className="font-body text-body-sm text-muted tabular-nums">
            {countText}
          </span>
          {onPageSizeChange && pageSize !== undefined ? (
            <div className="flex items-center gap-sm">
              <label
                htmlFor="table-page-size"
                className="font-body text-body-sm text-muted"
              >
                Itens por página:
              </label>
              <select
                id="table-page-size"
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="bg-surface text-on-surface border border-border rounded px-xs py-1 font-body text-body-sm tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          ) : (
            footerRight
          )}
        </div>
      )}
    </div>
  );
}

export function TableLoadingRows({
  colSpan,
  rows = 5,
}: {
  colSpan: number;
  rows?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i}>
          <td colSpan={colSpan} className="px-sm py-sm">
            <div className="h-5 w-full rounded bg-surface-header/80 animate-pulse" />
          </td>
        </tr>
      ))}
    </>
  );
}

export function TableEmptyRow({
  colSpan,
  icon = "inventory_2",
  title = "Nenhum registro encontrado",
  description = "Tente ajustar os filtros ou cadastrar um novo item.",
}: {
  colSpan: number;
  icon?: string;
  title?: string;
  description?: string;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-md py-xl text-center">
        <div className="flex flex-col items-center gap-xs text-muted">
          <span
            className="material-symbols-outlined text-[32px] text-muted/70"
            aria-hidden="true"
          >
            {icon}
          </span>
          <p className="font-label text-label-lg text-on-surface">{title}</p>
          <p className="font-body text-body-sm text-muted">{description}</p>
        </div>
      </td>
    </tr>
  );
}
