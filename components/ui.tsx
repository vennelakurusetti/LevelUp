"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl2 border border-surface-line/70 bg-surface/70 shadow-card backdrop-blur-sm animate-rise",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
      {children}
    </p>
  );
}

export function PageHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-7">
      <h1 className="font-display text-[26px] font-semibold tracking-tight text-ivory">
        {title}
      </h1>
      <p className="mt-1 text-[13.5px] text-muted">{subtitle}</p>
    </div>
  );
}

export function Stepper({
  label,
  value,
  onChange,
  min = 1,
  max = 180,
  step = 1,
  suffix = "min",
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-[13px] text-muted">{label}</span>
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => onChange(Math.max(min, value - step))}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-surface-line bg-surface-high text-faint transition-colors hover:text-ivory"
          aria-label={`Decrease ${label}`}
        >
          <Minus size={13} />
        </button>
        <span className="w-[52px] text-center font-mono text-[13.5px] font-medium text-ivory">
          {value} {suffix}
        </span>
        <button
          onClick={() => onChange(Math.min(max, value + step))}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-surface-line bg-surface-high text-faint transition-colors hover:text-ivory"
          aria-label={`Increase ${label}`}
        >
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  className,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "teal" | "danger";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13.5px] font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40",
        variant === "primary" &&
          "bg-amber text-ink shadow-glow hover:brightness-110 active:scale-[0.98]",
        variant === "teal" &&
          "bg-teal text-ink shadow-glow-teal hover:brightness-110 active:scale-[0.98]",
        variant === "ghost" &&
          "border border-surface-line bg-surface-high text-ivory hover:border-faint active:scale-[0.98]",
        variant === "danger" &&
          "border border-coral/30 bg-coral/10 text-coral hover:bg-coral/20 active:scale-[0.98]",
        className
      )}
    >
      {children}
    </button>
  );
}

export function StatPill({
  label,
  value,
  color = "#F5A623",
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-0.5 rounded-lg border border-surface-line bg-surface-high/50 px-3 py-3 text-center">
      <span className="font-mono text-[19px] font-semibold text-ivory">{value}</span>
      <span className="text-[10.5px] font-medium uppercase tracking-wide" style={{ color }}>
        {label}
      </span>
    </div>
  );
}
