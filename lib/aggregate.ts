import { CodingLogEntry, PomodoroSession, ReadingLogEntry, Task } from "./types";
import { addDays, toISODate } from "./utils";

export interface DayActivity {
  dateISO: string;
  focusMinutes: number;
  tasksCompleted: number;
  codingSolved: number;
  readingMinutes: number;
  score: number; // composite 0-4 intensity bucket for heatmap coloring
}

export function buildDailyActivity(
  sessions: PomodoroSession[],
  tasks: Task[],
  codingLogs: CodingLogEntry[],
  readingLogs: ReadingLogEntry[],
  days: number
): DayActivity[] {
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = addDays(end, -(days - 1));

  const map = new Map<string, DayActivity>();
  for (let i = 0; i < days; i++) {
    const d = toISODate(addDays(start, i));
    map.set(d, {
      dateISO: d,
      focusMinutes: 0,
      tasksCompleted: 0,
      codingSolved: 0,
      readingMinutes: 0,
      score: 0,
    });
  }

  for (const s of sessions) {
    if (s.type !== "focus") continue;
    const e = map.get(s.dateISO);
    if (e) e.focusMinutes += s.durationMin;
  }

  for (const t of tasks) {
    if (t.removedAt || !t.done || !t.completedAt) continue;
    const d = toISODate(new Date(t.completedAt));
    const e = map.get(d);
    if (e) e.tasksCompleted += 1;
  }

  for (const c of codingLogs) {
    const e = map.get(c.dateISO);
    if (e) e.codingSolved += c.count;
  }

  for (const r of readingLogs) {
    const e = map.get(r.dateISO);
    if (e) e.readingMinutes += r.minutes;
  }

  const result = Array.from(map.values());
  for (const e of result) {
    // Composite activity score just used to bucket heatmap color intensity
    const raw =
      e.focusMinutes / 25 + e.tasksCompleted * 0.5 + e.codingSolved * 0.5 + e.readingMinutes / 20;
    e.score = raw <= 0 ? 0 : raw < 1 ? 1 : raw < 2.5 ? 2 : raw < 5 ? 3 : 4;
  }

  return result;
}

export function currentStreak(activity: DayActivity[]): number {
  let streak = 0;
  for (let i = activity.length - 1; i >= 0; i--) {
    if (activity[i].score > 0) streak++;
    else break;
  }
  return streak;
}

export function bestStreak(activity: DayActivity[]): number {
  let best = 0;
  let cur = 0;
  for (const a of activity) {
    if (a.score > 0) {
      cur++;
      best = Math.max(best, cur);
    } else {
      cur = 0;
    }
  }
  return best;
}

export function monthlyTotals(activity: DayActivity[]) {
  const map = new Map<string, { label: string; focusMinutes: number }>();
  for (const a of activity) {
    const d = new Date(a.dateISO);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = d.toLocaleString("en-US", { month: "short" });
    const existing = map.get(key) ?? { label, focusMinutes: 0 };
    existing.focusMinutes += a.focusMinutes;
    map.set(key, existing);
  }
  return Array.from(map.values());
}

export function sumRange(activity: DayActivity[], n: number) {
  const slice = activity.slice(-n);
  return {
    focusMinutes: slice.reduce((a, d) => a + d.focusMinutes, 0),
    tasksCompleted: slice.reduce((a, d) => a + d.tasksCompleted, 0),
    codingSolved: slice.reduce((a, d) => a + d.codingSolved, 0),
    readingMinutes: slice.reduce((a, d) => a + d.readingMinutes, 0),
    activeDays: slice.filter((d) => d.score > 0).length,
  };
}
