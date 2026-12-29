"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// Account data stays out of the original guest storage keys.
export function useAccountStorage() {
  for (const store of [useTaskStore, usePomodoroStore, useCodingStore, useLearningStore]) {
    store.persist.setOptions({ storage: {
      getItem: () => null, setItem: () => {}, removeItem: () => {},
    } });
  }
}
import {
  CodingLogEntry,
  CodingPlatform,
  PomodoroSession,
  PomodoroSettings,
  ReadingLogEntry,
  Skill,
  Task,
} from "./types";
import { todayISO, uid } from "./utils";

/* ---------------- Pomodoro ---------------- */

interface PomodoroState {
  settings: PomodoroSettings;
  sessions: PomodoroSession[];
  updateSettings: (s: Partial<PomodoroSettings>) => void;
  logSession: (type: PomodoroSession["type"], durationMin: number) => void;
  clearHistory: () => void;
}

export const usePomodoroStore = create<PomodoroState>()(
  persist(
    (set) => ({
      settings: {
        focusMin: 25,
        breakMin: 5,
        longBreakMin: 15,
        sessionsUntilLongBreak: 4,
      },
      sessions: [],
      updateSettings: (s) =>
        set((state) => ({ settings: { ...state.settings, ...s } })),
      logSession: (type, durationMin) =>
        set((state) => ({
          sessions: [
            ...state.sessions,
            {
              id: uid(),
              dateISO: todayISO(),
              type,
              durationMin,
              completedAt: new Date().toISOString(),
            },
          ],
        })),
      clearHistory: () => set({ sessions: [] }),
    }),
    { name: "st-pomodoro" }
  )
);

/* ---------------- Tasks ---------------- */

interface TaskState {
  tasks: Task[];
  addTask: (text: string, priority: Task["priority"]) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  editTask: (id: string, text: string) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (text, priority) =>
        set((state) => ({
          tasks: [
            {
              id: uid(),
              text,
              done: false,
              priority,
              dateISO: todayISO(),
              createdAt: new Date().toISOString(),
              completedAt: null,
            },
            ...state.tasks,
          ],
        })),
      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  done: !t.done,
                  completedAt: !t.done ? new Date().toISOString() : null,
                }
              : t
          ),
        })),
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, removedAt: new Date().toISOString() } : t
          ),
        })),
      editTask: (id, text) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, text } : t)),
        })),
    }),
    { name: "st-tasks" }
  )
);

/* ---------------- Coding stats ---------------- */

interface CodingState {
  platforms: CodingPlatform[];
  logs: CodingLogEntry[];
  addPlatform: (name: string, colorHex: string) => void;
  updatePlatformCounts: (
    id: string,
    counts: Partial<Pick<CodingPlatform, "easy" | "medium" | "hard">>
  ) => void;
  deletePlatform: (id: string) => void;
  addLog: (platformId: string, count: number, note: string, dateISO?: string) => void;
  deleteLog: (id: string) => void;
}

const DEFAULT_PLATFORMS: CodingPlatform[] = [
  { id: uid(), name: "LeetCode", easy: 0, medium: 0, hard: 0, colorHex: "#F5A623" },
  { id: uid(), name: "Codeforces", easy: 0, medium: 0, hard: 0, colorHex: "#4FD1C5" },
  { id: uid(), name: "HackerRank", easy: 0, medium: 0, hard: 0, colorHex: "#E8604C" },
];

export const useCodingStore = create<CodingState>()(
  persist(
    (set) => ({
      platforms: DEFAULT_PLATFORMS,
      logs: [],
      addPlatform: (name, colorHex) =>
        set((state) => ({
          platforms: [
            ...state.platforms,
            { id: uid(), name, easy: 0, medium: 0, hard: 0, colorHex },
          ],
        })),
      updatePlatformCounts: (id, counts) =>
        set((state) => ({
          platforms: state.platforms.map((p) =>
            p.id === id ? { ...p, ...counts } : p
          ),
        })),
      deletePlatform: (id) =>
        set((state) => ({
          platforms: state.platforms.filter((p) => p.id !== id),
          logs: state.logs.filter((l) => l.platformId !== id),
        })),
      addLog: (platformId, count, note, dateISO) =>
        set((state) => ({
          logs: [
            {
              id: uid(),
              dateISO: dateISO ?? todayISO(),
              platformId,
              count,
              note,
            },
            ...state.logs,
          ],
        })),
      deleteLog: (id) =>
        set((state) => ({ logs: state.logs.filter((l) => l.id !== id) })),
    }),
    { name: "st-coding" }
  )
);

/* ---------------- Learning (reading + skills) ---------------- */

interface LearningState {
  readingLogs: ReadingLogEntry[];
  skills: Skill[];
  addReadingLog: (minutes: number, title: string, notes: string, dateISO?: string) => void;
  deleteReadingLog: (id: string) => void;
  addSkill: (name: string) => void;
  updateSkillStatus: (id: string, status: Skill["status"]) => void;
  updateSkillNotes: (id: string, notes: string) => void;
  deleteSkill: (id: string) => void;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      readingLogs: [],
      skills: [],
      addReadingLog: (minutes, title, notes, dateISO) =>
        set((state) => ({
          readingLogs: [
            {
              id: uid(),
              dateISO: dateISO ?? todayISO(),
              minutes,
              title,
              notes,
            },
            ...state.readingLogs,
          ],
        })),
      deleteReadingLog: (id) =>
        set((state) => ({
          readingLogs: state.readingLogs.filter((r) => r.id !== id),
        })),
      addSkill: (name) =>
        set((state) => ({
          skills: [
            {
              id: uid(),
              name,
              status: "not-started",
              notes: "",
              updatedAt: new Date().toISOString(),
            },
            ...state.skills,
          ],
        })),
      updateSkillStatus: (id, status) =>
        set((state) => ({
          skills: state.skills.map((s) =>
            s.id === id ? { ...s, status, updatedAt: new Date().toISOString() } : s
          ),
        })),
      updateSkillNotes: (id, notes) =>
        set((state) => ({
          skills: state.skills.map((s) =>
            s.id === id ? { ...s, notes, updatedAt: new Date().toISOString() } : s
          ),
        })),
      deleteSkill: (id) =>
        set((state) => ({ skills: state.skills.filter((s) => s.id !== id) })),
    }),
    { name: "st-learning" }
  )
);

/* ---------------- Hydration helper ---------------- */
import { useEffect, useState } from "react";

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
