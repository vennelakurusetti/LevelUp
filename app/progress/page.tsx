"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePomodoroStore, useTaskStore, useCodingStore, useLearningStore, useHydrated } from "@/lib/store";
import { buildDailyActivity, bestStreak, currentStreak, monthlyTotals, sumRange } from "@/lib/aggregate";
import { Card, Eyebrow, PageHeading, StatPill } from "@/components/ui";
import { Heatmap } from "@/components/Heatmap";
import { cn } from "@/lib/utils";

type Range = "day" | "week" | "month" | "year";
const RANGE_DAYS: Record<Range, number> = { day: 1, week: 7, month: 30, year: 365 };
const RANGE_LABEL: Record<Range, string> = { day: "Today", week: "This week", month: "This month", year: "This year" };

export default function ProgressPage() {
  const hydrated = useHydrated();
  const sessions = usePomodoroStore((s) => s.sessions);
  const tasks = useTaskStore((s) => s.tasks);
  const codingLogs = useCodingStore((s) => s.logs);
  const readingLogs = useLearningStore((s) => s.readingLogs);
  const [range, setRange] = useState<Range>("week");

  const activity = useMemo(
    () => buildDailyActivity(sessions, tasks, codingLogs, readingLogs, 365),
    [sessions, tasks, codingLogs, readingLogs]
  );

  const stats = sumRange(activity, RANGE_DAYS[range]);
  const chartData =
    range === "year"
      ? monthlyTotals(activity)
      : activity
          .slice(-RANGE_DAYS[range])
          .map((a) => ({ label: a.dateISO.slice(5), focusMinutes: a.focusMinutes }));

  return (
    <div>
      <PageHeading title="Progress" subtitle="Your study activity over time, at a glance." />

      <Card className="mb-5 px-5 py-5">
        <div className="mb-4 flex items-center justify-between">
          <Eyebrow>Contribution activity</Eyebrow>
          <div className="flex items-center gap-4 text-[11.5px] text-faint">
            <span>
              Streak:{" "}
              <span className="font-mono font-semibold text-amber">
                {hydrated ? currentStreak(activity) : "–"}
              </span>
            </span>
            <span>
              Best:{" "}
              <span className="font-mono font-semibold text-teal">
                {hydrated ? bestStreak(activity) : "–"}
              </span>
            </span>
          </div>
        </div>
        {hydrated ? (
          <Heatmap activity={activity} />
        ) : (
          <div className="h-[120px] animate-pulse rounded-lg bg-surface-high" />
        )}
      </Card>

      <div className="mb-5 flex gap-2">
        {(Object.keys(RANGE_LABEL) as Range[]).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={cn(
              "rounded-lg border px-3.5 py-2 text-[12.5px] font-medium transition-colors",
              range === r
                ? "border-amber/40 bg-amber-soft text-amber"
                : "border-surface-line text-faint hover:text-muted"
            )}
          >
            {RANGE_LABEL[r]}
          </button>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatPill label="Focus min" value={`${hydrated ? stats.focusMinutes : "–"}`} color="#F5A623" />
        <StatPill label="Tasks done" value={`${hydrated ? stats.tasksCompleted : "–"}`} color="#4FD1C5" />
        <StatPill label="Solved" value={`${hydrated ? stats.codingSolved : "–"}`} color="#E8604C" />
        <StatPill label="Reading min" value={`${hydrated ? stats.readingMinutes : "–"}`} color="#F5A623" />
        <StatPill label="Active days" value={`${hydrated ? stats.activeDays : "–"}`} color="#4FD1C5" />
      </div>

      <Card className="px-5 py-5">
        <Eyebrow>Focus minutes — {RANGE_LABEL[range].toLowerCase()}</Eyebrow>
        <div className="h-[240px] w-full">
          {hydrated && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242B38" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#565F70", fontSize: 10.5 }}
                  axisLine={{ stroke: "#242B38" }}
                  tickLine={false}
                />
                <YAxis tick={{ fill: "#565F70", fontSize: 10.5 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "#1A2029",
                    border: "1px solid #242B38",
                    borderRadius: 8,
                    fontSize: 12,
                    color: "#F2EFEA",
                  }}
                  cursor={{ fill: "#F5A62311" }}
                />
                <Bar dataKey="focusMinutes" fill="#F5A623" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
}
