"use client";

import { useTimer, resetTimer, toggleTimer } from "@/lib/timer";
import { Pause, Play, RotateCcw } from "lucide-react";
import { usePomodoroStore, useHydrated } from "@/lib/store";
import { PomodoroRing } from "@/components/PomodoroRing";
import { Button, Card, Eyebrow, PageHeading, Stepper, StatPill } from "@/components/ui";
import { todayISO } from "@/lib/utils";

export default function FocusPage() {
  const hydrated = useHydrated();
  const settings = usePomodoroStore((s) => s.settings);
  const updateSettings = usePomodoroStore((s) => s.updateSettings);
  const sessions = usePomodoroStore((s) => s.sessions);

  const { phase, cycle: focusStreakInCycle, duration, remaining, deadline } = useTimer();
  const isRunning = deadline !== null;
  const totalSeconds = duration ? duration / 1000 : settings.focusMin * 60;
  const secondsLeft = duration ? Math.ceil(remaining / 1000) : totalSeconds;

  const todayFocusSessions = hydrated
    ? sessions.filter((s) => s.type === "focus" && s.dateISO === todayISO()).length
    : 0;
  const todayFocusMinutes = hydrated
    ? sessions
        .filter((s) => s.type === "focus" && s.dateISO === todayISO())
        .reduce((a, s) => a + s.durationMin, 0)
    : 0;

  return (
    <div>
      <PageHeading
        title="Focus"
        subtitle="Keep this tab open while you work elsewhere. Completed sessions count automatically."
      />

      <div className="grid gap-5 md:grid-cols-[1fr_300px]">
        <Card className="flex flex-col items-center px-6 py-10">
          <PomodoroRing
            phase={phase}
            secondsLeft={secondsLeft}
            totalSeconds={totalSeconds}
            isRunning={isRunning}
          />

          <div className="mt-9 flex items-center gap-3">
            <Button onClick={toggleTimer} className="w-[136px]">
              {isRunning ? <Pause size={16} /> : <Play size={16} />}
              {isRunning ? "Pause" : secondsLeft === totalSeconds ? "Start" : "Resume"}
            </Button>
            <Button onClick={resetTimer} variant="ghost">
              <RotateCcw size={15} />
              Reset
            </Button>
          </div>

          <div className="mt-8 flex w-full max-w-sm gap-3">
            <StatPill label="Sessions today" value={`${todayFocusSessions}`} color="#F5A623" />
            <StatPill
              label="Minutes today"
              value={`${todayFocusMinutes}`}
              color="#4FD1C5"
            />
            <StatPill
              label="Cycle"
              value={`${focusStreakInCycle}/${settings.sessionsUntilLongBreak}`}
              color="#E8604C"
            />
          </div>
        </Card>

        <Card className="px-5 py-5">
          <Eyebrow>Session lengths</Eyebrow>
          <div className="divide-y divide-surface-line/70">
            <Stepper
              label="Focus"
              value={settings.focusMin}
              onChange={(v) => updateSettings({ focusMin: v })}
              min={5}
              max={90}
              step={5}
            />
            <Stepper
              label="Short break"
              value={settings.breakMin}
              onChange={(v) => updateSettings({ breakMin: v })}
              min={1}
              max={30}
              step={1}
            />
            <Stepper
              label="Long break"
              value={settings.longBreakMin}
              onChange={(v) => updateSettings({ longBreakMin: v })}
              min={5}
              max={45}
              step={5}
            />
            <Stepper
              label="Sessions until long break"
              value={settings.sessionsUntilLongBreak}
              onChange={(v) => updateSettings({ sessionsUntilLongBreak: v })}
              min={2}
              max={8}
              step={1}
              suffix=""
            />
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-faint">
            Changes apply immediately if the timer is paused. Breaks and the next focus
            session start automatically when the ring completes.
          </p>
        </Card>
      </div>
    </div>
  );
}
