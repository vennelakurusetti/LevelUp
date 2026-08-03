"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { usePomodoroStore, useHydrated } from "@/lib/store";
import { PomodoroPhase } from "@/lib/types";
import { PomodoroRing } from "@/components/PomodoroRing";
import { Button, Card, Eyebrow, PageHeading, Stepper, StatPill } from "@/components/ui";
import { todayISO } from "@/lib/utils";

function nextPhase(
  current: PomodoroPhase,
  focusCountSinceLongBreak: number,
  sessionsUntilLongBreak: number
): PomodoroPhase {
  if (current === "focus") {
    return focusCountSinceLongBreak >= sessionsUntilLongBreak - 1 ? "longBreak" : "break";
  }
  return "focus";
}

function durationFor(phase: PomodoroPhase, settings: {
  focusMin: number;
  breakMin: number;
  longBreakMin: number;
}) {
  if (phase === "focus") return settings.focusMin * 60;
  if (phase === "break") return settings.breakMin * 60;
  return settings.longBreakMin * 60;
}

export default function FocusPage() {
  const hydrated = useHydrated();
  const settings = usePomodoroStore((s) => s.settings);
  const updateSettings = usePomodoroStore((s) => s.updateSettings);
  const logSession = usePomodoroStore((s) => s.logSession);
  const sessions = usePomodoroStore((s) => s.sessions);

  const [phase, setPhase] = useState<PomodoroPhase>("focus");
  const [secondsLeft, setSecondsLeft] = useState(settings.focusMin * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [focusStreakInCycle, setFocusStreakInCycle] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Keep the countdown in sync with settings changes while paused
  useEffect(() => {
    if (!isRunning) setSecondsLeft(durationFor(phase, settings));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.focusMin, settings.breakMin, settings.longBreakMin]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handlePhaseComplete();
            return prev;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, phase, focusStreakInCycle, settings]);

  function handlePhaseComplete() {
    const completedDuration = durationFor(phase, settings) / 60;
    logSession(phase, completedDuration);

    const upcoming = nextPhase(phase, focusStreakInCycle, settings.sessionsUntilLongBreak);
    const newCycleCount =
      phase === "focus"
        ? upcoming === "longBreak"
          ? 0
          : focusStreakInCycle + 1
        : focusStreakInCycle;

    setFocusStreakInCycle(newCycleCount);
    setPhase(upcoming);
    setSecondsLeft(durationFor(upcoming, settings));
  }

  function toggleRun() {
    setIsRunning((r) => !r);
  }

  function reset() {
    setIsRunning(false);
    setSecondsLeft(durationFor(phase, settings));
  }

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
        subtitle="Run a Pomodoro session, then let the break reset you before the next one."
      />

      <div className="grid gap-5 md:grid-cols-[1fr_300px]">
        <Card className="flex flex-col items-center px-6 py-10">
          <PomodoroRing
            phase={phase}
            secondsLeft={secondsLeft}
            totalSeconds={durationFor(phase, settings)}
            isRunning={isRunning}
          />

          <div className="mt-9 flex items-center gap-3">
            <Button onClick={toggleRun} className="w-[136px]">
              {isRunning ? <Pause size={16} /> : <Play size={16} />}
              {isRunning ? "Pause" : secondsLeft === durationFor(phase, settings) ? "Start" : "Resume"}
            </Button>
            <Button onClick={reset} variant="ghost">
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
