"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { usePomodoroStore } from "./store";
import type { PomodoroPhase, PomodoroSession, PomodoroSettings } from "./types";
import { toISODate, uid } from "./utils";

interface Timer {
  phase: PomodoroPhase;
  cycle: number;
  duration: number;
  remaining: number;
  deadline: number | null;
}

function lengthMs(phase: PomodoroPhase, settings: PomodoroSettings) {
  return settings[phase === "focus" ? "focusMin" : phase === "break" ? "breakMin" : "longBreakMin"] * 60000;
}

export const useTimer = create<Timer>(() => ({
  phase: "focus", cycle: 0, duration: 0, remaining: 0, deadline: null,
}));

export function resetTimer() {
  const duration = lengthMs(useTimer.getState().phase, usePomodoroStore.getState().settings);
  useTimer.setState({ duration, remaining: duration, deadline: null });
}

export function tick(now = Date.now()) {
  let { deadline, phase, cycle, duration } = useTimer.getState();
  if (deadline === null) return;
  const { settings } = usePomodoroStore.getState();
  const completed: PomodoroSession[] = [];
  // Advance from each scheduled boundary, even when the browser suspended callbacks.
  while (now >= deadline) {
    const end = new Date(deadline);
    completed.push({
      id: uid(), type: phase, durationMin: duration / 60000,
      dateISO: toISODate(end), completedAt: end.toISOString(),
    });
    if (phase === "focus") {
      cycle++;
      phase = cycle >= settings.sessionsUntilLongBreak ? "longBreak" : "break";
      if (phase === "longBreak") cycle = 0;
    } else {
      phase = "focus";
    }
    duration = lengthMs(phase, settings);
    deadline += duration;
  }
  useTimer.setState({ deadline, phase, cycle, duration, remaining: deadline - now });
  if (completed.length) {
    usePomodoroStore.setState(s => ({ sessions: s.sessions.concat(completed) }));
  }
}

export function toggleTimer() {
  const now = Date.now();
  const timer = useTimer.getState();
  if (timer.deadline !== null) {
    tick(now);
    useTimer.setState({ deadline: null });
  } else {
    if (!timer.duration) resetTimer();
    useTimer.setState({ deadline: now + useTimer.getState().remaining });
  }
}

export function TimerClock() {
  const running = useTimer(s => s.deadline !== null);
  useEffect(() => {
    if (!useTimer.getState().duration) resetTimer();
    return usePomodoroStore.subscribe((state, prev) => {
      if (state.settings !== prev.settings && useTimer.getState().deadline === null) resetTimer();
    });
  }, []);
  useEffect(() => {
    if (!running) return;
    const refresh = () => tick();
    refresh();
    const interval = window.setInterval(refresh, 1000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [running]);
  return null;
}
