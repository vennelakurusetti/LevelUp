"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLearningStore, useHydrated } from "@/lib/store";
import { Skill, SkillStatus } from "@/lib/types";
import { Button, Card, Eyebrow, PageHeading, StatPill } from "@/components/ui";
import { cn, todayISO } from "@/lib/utils";

const STATUS_META: Record<SkillStatus, { label: string; color: string }> = {
  "not-started": { label: "Not started", color: "#8B93A3" },
  "in-progress": { label: "In progress", color: "#F5A623" },
  done: { label: "Done", color: "#4FD1C5" },
};

function SkillRow({ skill }: { skill: Skill }) {
  const updateSkillStatus = useLearningStore((s) => s.updateSkillStatus);
  const updateSkillNotes = useLearningStore((s) => s.updateSkillNotes);
  const deleteSkill = useLearningStore((s) => s.deleteSkill);

  return (
    <div className="flex flex-col gap-2 border-b border-surface-line/60 py-3.5 last:border-0">
      <div className="flex items-center gap-3">
        <span className="flex-1 text-[13.5px] font-medium text-ivory">{skill.name}</span>
        <div className="flex gap-1.5">
          {(Object.keys(STATUS_META) as SkillStatus[]).map((s) => (
            <button
              key={s}
              onClick={() => updateSkillStatus(skill.id, s)}
              className="rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-opacity"
              style={{
                color: STATUS_META[s].color,
                backgroundColor: `${STATUS_META[s].color}22`,
                opacity: skill.status === s ? 1 : 0.35,
              }}
            >
              {STATUS_META[s].label}
            </button>
          ))}
        </div>
        <button onClick={() => deleteSkill(skill.id)} className="text-faint hover:text-coral">
          <Trash2 size={14} />
        </button>
      </div>
      <input
        value={skill.notes}
        onChange={(e) => updateSkillNotes(skill.id, e.target.value)}
        placeholder="Notes — what's next, resources, blockers..."
        className="rounded-md border border-surface-line/70 bg-surface-high/60 px-2.5 py-1.5 text-[12px] text-muted placeholder:text-faint focus:border-amber/40"
      />
    </div>
  );
}

export default function LearningPage() {
  const hydrated = useHydrated();
  const readingLogs = useLearningStore((s) => s.readingLogs);
  const addReadingLog = useLearningStore((s) => s.addReadingLog);
  const deleteReadingLog = useLearningStore((s) => s.deleteReadingLog);
  const skills = useLearningStore((s) => s.skills);
  const addSkill = useLearningStore((s) => s.addSkill);

  const [minutes, setMinutes] = useState(20);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [newSkill, setNewSkill] = useState("");

  const weekMinutes = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return readingLogs
      .filter((r) => new Date(r.dateISO) >= weekAgo)
      .reduce((a, r) => a + r.minutes, 0);
  }, [readingLogs]);

  const inProgressCount = skills.filter((s) => s.status === "in-progress").length;
  const doneCount = skills.filter((s) => s.status === "done").length;

  function submitReading(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || minutes <= 0) return;
    addReadingLog(minutes, title.trim(), notes.trim());
    setTitle("");
    setNotes("");
    setMinutes(20);
  }

  function submitSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!newSkill.trim()) return;
    addSkill(newSkill.trim());
    setNewSkill("");
  }

  return (
    <div>
      <PageHeading
        title="Learning"
        subtitle="Daily reading habits and the new skills you're building, tracked side by side."
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatPill label="Min this week" value={`${hydrated ? weekMinutes : "–"}`} color="#F5A623" />
        <StatPill label="Entries" value={`${hydrated ? readingLogs.length : "–"}`} color="#4FD1C5" />
        <StatPill label="In progress" value={`${hydrated ? inProgressCount : "–"}`} color="#F5A623" />
        <StatPill label="Skills done" value={`${hydrated ? doneCount : "–"}`} color="#4FD1C5" />
      </div>

      <Card className="mb-5 px-5 py-5">
        <Eyebrow>Reading &amp; daily trends</Eyebrow>
        <form onSubmit={submitReading} className="mb-4 flex flex-wrap gap-2">
          <input
            type="number"
            min={1}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="w-20 rounded-lg border border-surface-line bg-surface-high px-3 py-2 text-[13px] text-ivory"
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What did you read? e.g. NYT tech section, English novel ch.3"
            className="min-w-[220px] flex-1 rounded-lg border border-surface-line bg-surface-high px-3.5 py-2 text-[13px] text-ivory placeholder:text-faint focus:border-amber/50"
          />
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (optional)"
            className="min-w-[140px] flex-1 rounded-lg border border-surface-line bg-surface-high px-3.5 py-2 text-[13px] text-ivory placeholder:text-faint focus:border-amber/50"
          />
          <Button type="submit">
            <Plus size={14} />
            Log
          </Button>
        </form>

        <div className="flex flex-col divide-y divide-surface-line/60">
          {hydrated && readingLogs.length === 0 && (
            <p className="py-6 text-center text-[13px] text-faint">
              No reading logged yet — add today's entry above.
            </p>
          )}
          {hydrated &&
            readingLogs.slice(0, 10).map((r) => (
              <div key={r.id} className="flex items-center gap-3 py-2.5">
                <span className="w-20 shrink-0 font-mono text-[11.5px] text-faint">
                  {r.dateISO === todayISO() ? "Today" : r.dateISO.slice(5)}
                </span>
                <span className="font-mono text-[13px] text-amber">{r.minutes}m</span>
                <span className="flex-1 truncate text-[12.5px] text-ivory">{r.title}</span>
                <span className="hidden max-w-[160px] truncate text-[11.5px] text-faint sm:block">
                  {r.notes}
                </span>
                <button onClick={() => deleteReadingLog(r.id)} className="text-faint hover:text-coral">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
        </div>
      </Card>

      <Card className="px-5 py-5">
        <Eyebrow>Skills in progress</Eyebrow>
        <form onSubmit={submitSkill} className="mb-3 flex gap-2">
          <input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="Add a skill — e.g. LangGraph, System Design, Spanish"
            className="flex-1 rounded-lg border border-surface-line bg-surface-high px-3.5 py-2 text-[13px] text-ivory placeholder:text-faint focus:border-amber/50"
          />
          <Button type="submit" variant="ghost">
            <Plus size={14} />
            Add
          </Button>
        </form>

        {hydrated && skills.length === 0 && (
          <p className="py-6 text-center text-[13px] text-faint">
            Nothing tracked yet — add a skill you're learning above.
          </p>
        )}
        <div className={cn(hydrated && skills.length > 0 && "divide-y divide-surface-line/60")}>
          {hydrated && skills.map((s) => <SkillRow key={s.id} skill={s} />)}
        </div>
      </Card>
    </div>
  );
}
