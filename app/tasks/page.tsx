"use client";

import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Check, Plus, Trash2 } from "lucide-react";
import { useTaskStore, useHydrated } from "@/lib/store";
import { Priority, Task } from "@/lib/types";
import { Button, Card, Eyebrow, PageHeading } from "@/components/ui";
import { cn, todayISO, toISODate } from "@/lib/utils";

const PRIORITY_META: Record<Priority, { label: string; color: string }> = {
  high: { label: "High", color: "#E8604C" },
  med: { label: "Medium", color: "#F5A623" },
  low: { label: "Low", color: "#4FD1C5" },
};

function TaskRow({ task, locked }: { task: Task; locked: boolean }) {
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const meta = PRIORITY_META[task.priority];

  return (
    <div className="group flex items-center gap-3 border-b border-surface-line/60 px-1 py-3 last:border-0">
      <button
        disabled={locked}
        onClick={() => toggleTask(task.id)}
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
          task.done ? "border-teal bg-teal text-ink" : "border-surface-line hover:border-teal"
        )}
        aria-label={task.done ? "Mark incomplete" : "Mark complete"}
      >
        {task.done && <Check size={12} strokeWidth={3} />}
      </button>

      <span
        className={cn(
          "min-w-0 flex-1 break-words text-[13.5px]",
          task.done ? "text-faint line-through" : "text-ivory"
        )}
      >
        {task.text}
      </span>

      <span
        className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
        style={{ color: meta.color, backgroundColor: `${meta.color}22` }}
      >
        {meta.label}
      </span>

      {!locked && <button
        onClick={() => deleteTask(task.id)}
        className="text-faint hover:text-coral"
        aria-label="Remove task"
      >
        <Trash2 size={15} />
      </button>}
    </div>
  );
}

export default function TasksPage() {
  const hydrated = useHydrated();
  const tasks = useTaskStore((s) => s.tasks);
  const addTask = useTaskStore((s) => s.addTask);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("med");

  const [today, setToday] = useState(todayISO);
  const [history, setHistory] = useState("");
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      setToday(todayISO());
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      timer = window.setTimeout(refresh, Math.max(1, midnight.getTime() - Date.now()));
    }
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const days = useMemo(() => {
    const groups = new Map<string, Task[]>();
    for (const task of tasks) {
      const day = task.dateISO ?? toISODate(new Date(task.createdAt));
      if (!groups.has(day)) groups.set(day, []);
      groups.get(day)!.push(task);
    }
    return groups;
  }, [tasks]);
  const list = days.get(history || today) ?? [];
  const pending = list.filter((t) => !t.removedAt && !t.done);
  const done = list.filter((t) => !t.removedAt && t.done);
  const removed = list.filter((t) => t.removedAt);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    addTask(text.trim(), priority);
    setText("");
  }

  return (
    <div>
      <PageHeading title="Daily tasks" subtitle="Start fresh each day. Past lists are saved in this browser." />

      {hydrated && <div className="mb-5 flex flex-wrap items-center gap-3 text-sm">
        <select aria-label="Task history" value={history} onChange={(e) => setHistory(e.target.value)}
          className="rounded-lg border border-surface-line bg-surface-high px-3 py-2 text-ivory">
          <option value="">Today · {format(parseISO(today), "MMM d, yyyy")}</option>
          {Array.from(days.keys()).sort().reverse().filter(d => d !== today).map(d =>
            <option key={d} value={d}>{format(parseISO(d), "EEE, MMM d, yyyy")}</option>
          )}
        </select>
        {history && <button className="text-amber" onClick={() => setHistory("")}>Back to today</button>}
        <span className="text-muted">{done.length} of {pending.length + done.length} completed</span>
      </div>}

      {!history && <Card className="mb-5 px-5 py-5">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a task — e.g. Finish DSA sheet, revise Chapter 4..."
            className="flex-1 rounded-lg border border-surface-line bg-surface-high px-3.5 py-2.5 text-[13.5px] text-ivory placeholder:text-faint focus:border-amber/50"
          />
          <div className="flex gap-2">
            {(Object.keys(PRIORITY_META) as Priority[]).map((p) => (
              <button
                type="button"
                key={p}
                onClick={() => setPriority(p)}
                className={cn(
                  "rounded-lg border px-3 py-2.5 text-[12px] font-medium transition-colors",
                  priority === p
                    ? "border-transparent"
                    : "border-surface-line text-faint hover:text-muted"
                )}
                style={
                  priority === p
                    ? { backgroundColor: `${PRIORITY_META[p].color}22`, color: PRIORITY_META[p].color }
                    : undefined
                }
              >
                {PRIORITY_META[p].label}
              </button>
            ))}
            <Button type="submit">
              <Plus size={15} />
              Add
            </Button>
          </div>
        </form>
      </Card>}

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="px-5 py-4">
          <Eyebrow>{history ? "Unfinished" : "Pending"} — {hydrated ? pending.length : "–"}</Eyebrow>
          {hydrated && pending.length === 0 && (
            <p className="py-6 text-center text-[13px] text-faint">
              {done.length ? "All tasks completed." : history ? "No unfinished tasks." : "Add your first task above."}
            </p>
          )}
          {hydrated && pending.map((t) => <TaskRow key={t.id} task={t} locked={!!history} />)}
        </Card>

        <Card className="px-5 py-4">
          <Eyebrow>Completed — {hydrated ? done.length : "–"}</Eyebrow>
          {hydrated && done.length === 0 && (
            <p className="py-6 text-center text-[13px] text-faint">
              {history ? "No tasks completed." : "Completed tasks will show up here."}
            </p>
          )}
          {hydrated && done.map((t) => <TaskRow key={t.id} task={t} locked={!!history} />)}
        </Card>
      </div>
      {hydrated && removed.length > 0 && <details className="mt-5 text-sm text-muted">
        <summary className="cursor-pointer">Removed tasks ({removed.length})</summary>
        {removed.map(t => <TaskRow key={t.id} task={t} locked />)}
      </details>}
    </div>
  );
}
