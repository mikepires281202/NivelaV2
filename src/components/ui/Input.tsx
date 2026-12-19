"use client";

import React from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  rightElement?: React.ReactNode;
  mono?: boolean;
}

export function Input({
  label,
  error,
  rightElement,
  mono = false,
  id,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-xs">
      {label && (
        <label
          htmlFor={id}
          className="font-label text-label-lg text-on-surface"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={id}
          className={`w-full px-sm py-xs bg-background text-on-background placeholder:text-muted border border-border rounded ${
            mono ? "font-mono text-mono-md tabular-nums" : "font-body text-body-md"
          } focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change ease-state-change ${
            rightElement ? "pr-10" : ""
          } ${className}`}
          {...props}
        />
        {rightElement}
      </div>
      {error && (
        <span className="font-body text-body-sm text-error">{error}</span>
      )}
    </div>
  );
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function Select({
  label,
  error,
  id,
  className = "",
  children,
  ...props
}: SelectProps) {
  return (
    <div className="flex flex-col gap-xs">
      {label && (
        <label
          htmlFor={id}
          className="font-label text-label-lg text-on-surface"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className={`bg-background text-on-background border border-border rounded px-sm py-xs font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change ease-state-change ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <span className="font-body text-body-sm text-error">{error}</span>
      )}
    </div>
  );
}

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Buscar...",
  ariaLabel = "Buscar",
  className = "w-full sm:w-80",
}: SearchBarProps) {
  return (
    <form
      role="search"
      onSubmit={(e) => e.preventDefault()}
      className={`relative flex items-center ${className}`}
    >
      <span
        className="material-symbols-outlined text-[20px] text-muted absolute left-3 pointer-events-none"
        aria-hidden="true"
      >
        search
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className="w-full pl-10 pr-sm py-xs bg-surface text-on-surface placeholder:text-muted border border-border rounded font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change ease-state-change"
      />
    </form>
  );
}
