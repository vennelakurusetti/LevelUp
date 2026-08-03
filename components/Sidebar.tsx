"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Timer, ListChecks, LineChart, Code2, BookOpen, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePomodoroStore, useHydrated } from "@/lib/store";
import { buildDailyActivity, currentStreak } from "@/lib/aggregate";
import { useTaskStore, useCodingStore, useLearningStore } from "@/lib/store";

const NAV = [
  { href: "/", label: "Focus", icon: Timer },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/progress", label: "Progress", icon: LineChart },
  { href: "/coding", label: "Coding Stats", icon: Code2 },
  { href: "/learning", label: "Learning", icon: BookOpen },
];

export function Sidebar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const sessions = usePomodoroStore((s) => s.sessions);
  const tasks = useTaskStore((s) => s.tasks);
  const codingLogs = useCodingStore((s) => s.logs);
  const readingLogs = useLearningStore((s) => s.readingLogs);

  const streak = hydrated
    ? currentStreak(buildDailyActivity(sessions, tasks, codingLogs, readingLogs, 365))
    : 0;

  return (
    <aside className="fixed left-0 top-0 z-20 flex h-screen w-[220px] flex-col border-r border-surface-line/70 bg-surface/60 px-4 py-6 backdrop-blur-xl max-md:hidden">
      <div className="mb-8 flex items-center gap-2.5 px-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber to-amber-dim shadow-glow">
          <span className="font-display text-sm font-bold text-ink">L</span>
        </div>
        <span className="font-display text-[15px] font-semibold tracking-tight text-ivory">
          Level Up
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-amber-soft text-amber"
                  : "text-muted hover:bg-surface-high hover:text-ivory"
              )}
            >
              <Icon
                size={17}
                strokeWidth={2}
                className={cn(active ? "text-amber" : "text-faint group-hover:text-muted")}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2.5 rounded-lg border border-surface-line bg-surface-high/60 px-3 py-2.5">
        <Flame size={16} className="text-coral" />
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[13px] font-semibold text-ivory">
            {hydrated ? streak : "–"} day{streak === 1 ? "" : "s"}
          </span>
          <span className="text-[10.5px] text-faint">current streak</span>
        </div>
      </div>
    </aside>
  );
}
