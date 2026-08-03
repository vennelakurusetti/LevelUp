"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useCodingStore, useHydrated } from "@/lib/store";
import { Button, Card, Eyebrow, PageHeading, StatPill } from "@/components/ui";
import { DifficultyRing } from "@/components/DifficultyRing";
import { todayISO } from "@/lib/utils";

const SWATCHES = ["#F5A623", "#4FD1C5", "#E8604C", "#8B93A3", "#F2EFEA"];

export default function CodingPage() {
  const hydrated = useHydrated();
  const platforms = useCodingStore((s) => s.platforms);
  const logs = useCodingStore((s) => s.logs);
  const addPlatform = useCodingStore((s) => s.addPlatform);
  const updatePlatformCounts = useCodingStore((s) => s.updatePlatformCounts);
  const deletePlatform = useCodingStore((s) => s.deletePlatform);
  const addLog = useCodingStore((s) => s.addLog);
  const deleteLog = useCodingStore((s) => s.deleteLog);

  const [newPlatform, setNewPlatform] = useState("");
  const [logPlatform, setLogPlatform] = useState("");
  const [logCount, setLogCount] = useState(1);
  const [logNote, setLogNote] = useState("");

  const totals = useMemo(
    () =>
      platforms.reduce(
        (acc, p) => ({
          easy: acc.easy + p.easy,
          medium: acc.medium + p.medium,
          hard: acc.hard + p.hard,
        }),
        { easy: 0, medium: 0, hard: 0 }
      ),
    [platforms]
  );

  function submitLog(e: React.FormEvent) {
    e.preventDefault();
    const pid = logPlatform || platforms[0]?.id;
    if (!pid || logCount <= 0) return;
    addLog(pid, logCount, logNote.trim());
    setLogCount(1);
    setLogNote("");
  }

  return (
    <div>
      <PageHeading
        title="Coding Stats"
        subtitle="Manually log what you've solved across every platform you practice on."
      />

      <div className="mb-5 grid gap-5 md:grid-cols-[auto_1fr]">
        <Card className="flex items-center justify-center px-8 py-8">
          <DifficultyRing easy={totals.easy} medium={totals.medium} hard={totals.hard} />
        </Card>

        <Card className="flex flex-col justify-center gap-3 px-6 py-6">
          <StatPill label="Easy" value={`${hydrated ? totals.easy : "–"}`} color="#4FD1C5" />
          <StatPill label="Medium" value={`${hydrated ? totals.medium : "–"}`} color="#F5A623" />
          <StatPill label="Hard" value={`${hydrated ? totals.hard : "–"}`} color="#E8604C" />
        </Card>
      </div>

      <Card className="mb-5 px-5 py-5">
        <Eyebrow>Platforms</Eyebrow>
        <div className="flex flex-col divide-y divide-surface-line/60">
          {hydrated &&
            platforms.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: p.colorHex }}
                />
                <span className="min-w-[110px] text-[13.5px] font-medium text-ivory">{p.name}</span>
                <CountInput
                  label="Easy"
                  value={p.easy}
                  color="#4FD1C5"
                  onChange={(v) => updatePlatformCounts(p.id, { easy: v })}
                />
                <CountInput
                  label="Med"
                  value={p.medium}
                  color="#F5A623"
                  onChange={(v) => updatePlatformCounts(p.id, { medium: v })}
                />
                <CountInput
                  label="Hard"
                  value={p.hard}
                  color="#E8604C"
                  onChange={(v) => updatePlatformCounts(p.id, { hard: v })}
                />
                <span className="ml-auto font-mono text-[13px] text-muted">
                  {p.easy + p.medium + p.hard} total
                </span>
                <button
                  onClick={() => deletePlatform(p.id)}
                  className="text-faint hover:text-coral"
                  aria-label={`Remove ${p.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
        </div>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newPlatform.trim()) return;
            addPlatform(newPlatform.trim(), SWATCHES[platforms.length % SWATCHES.length]);
            setNewPlatform("");
          }}
        >
          <input
            value={newPlatform}
            onChange={(e) => setNewPlatform(e.target.value)}
            placeholder="Add another platform — e.g. Codewars, GFG..."
            className="flex-1 rounded-lg border border-surface-line bg-surface-high px-3.5 py-2 text-[13px] text-ivory placeholder:text-faint focus:border-amber/50"
          />
          <Button type="submit" variant="ghost">
            <Plus size={14} />
            Add
          </Button>
        </form>
      </Card>

      <Card className="px-5 py-5">
        <Eyebrow>Log today's solves</Eyebrow>
        <form onSubmit={submitLog} className="mb-4 flex flex-wrap gap-2">
          <select
            value={logPlatform || platforms[0]?.id}
            onChange={(e) => setLogPlatform(e.target.value)}
            className="rounded-lg border border-surface-line bg-surface-high px-3 py-2 text-[13px] text-ivory"
          >
            {platforms.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            value={logCount}
            onChange={(e) => setLogCount(Number(e.target.value))}
            className="w-20 rounded-lg border border-surface-line bg-surface-high px-3 py-2 text-[13px] text-ivory"
          />
          <input
            value={logNote}
            onChange={(e) => setLogNote(e.target.value)}
            placeholder="Which question(s)? e.g. Two Sum, Merge Intervals"
            className="min-w-[200px] flex-1 rounded-lg border border-surface-line bg-surface-high px-3.5 py-2 text-[13px] text-ivory placeholder:text-faint focus:border-amber/50"
          />
          <Button type="submit">
            <Plus size={14} />
            Log
          </Button>
        </form>

        <div className="flex flex-col divide-y divide-surface-line/60">
          {hydrated && logs.length === 0 && (
            <p className="py-6 text-center text-[13px] text-faint">
              No solves logged yet — add your first one above.
            </p>
          )}
          {hydrated &&
            logs.slice(0, 12).map((log) => {
              const platform = platforms.find((p) => p.id === log.platformId);
              return (
                <div key={log.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-20 shrink-0 font-mono text-[11.5px] text-faint">
                    {log.dateISO === todayISO() ? "Today" : log.dateISO.slice(5)}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
                    style={{
                      color: platform?.colorHex ?? "#8B93A3",
                      backgroundColor: `${platform?.colorHex ?? "#8B93A3"}22`,
                    }}
                  >
                    {platform?.name ?? "Unknown"}
                  </span>
                  <span className="font-mono text-[13px] text-ivory">+{log.count}</span>
                  <span className="flex-1 truncate text-[12.5px] text-muted">{log.note}</span>
                  <button
                    onClick={() => deleteLog(log.id)}
                    className="text-faint hover:text-coral"
                    aria-label="Delete log"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
        </div>
      </Card>
    </div>
  );
}

function CountInput({
  label,
  value,
  color,
  onChange,
}: {
  label: string;
  value: number;
  color: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex items-center gap-1.5 text-[12px]" style={{ color }}>
      {label}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
        className="w-14 rounded-md border border-surface-line bg-surface-high px-1.5 py-1 text-center font-mono text-[12.5px] text-ivory"
      />
    </label>
  );
}
