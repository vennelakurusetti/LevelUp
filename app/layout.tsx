import type { Metadata } from "next";
import "./globals.css";
import { TimerClock } from "@/lib/timer";
import { Sidebar } from "@/components/Sidebar";
import { MobileNav } from "@/components/MobileNav";
import { Account } from "@/components/Account";

export const metadata: Metadata = {
  title: "Level Up — Daily Study Tracker",
  description: "A personal focus timer, task list, and study progress tracker.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Account>
        <TimerClock />
        <Sidebar />
        <main className="min-h-screen pb-24 pt-6 md:ml-[220px] md:pb-10">
          <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">{children}</div>
        </main>
        <MobileNav />
        </Account>
      </body>
    </html>
  );
}
