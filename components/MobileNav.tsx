"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Timer, ListChecks, LineChart, Code2, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Focus", icon: Timer },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/progress", label: "Progress", icon: LineChart },
  { href: "/coding", label: "Coding", icon: Code2 },
  { href: "/learning", label: "Learning", icon: BookOpen },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t border-surface-line/70 bg-surface/90 py-2 backdrop-blur-xl md:hidden">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-medium",
              active ? "text-amber" : "text-faint"
            )}
          >
            <Icon size={18} strokeWidth={2} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
