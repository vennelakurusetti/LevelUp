export type PomodoroPhase = "focus" | "break" | "longBreak";

export interface PomodoroSettings {
  focusMin: number;
  breakMin: number;
  longBreakMin: number;
  sessionsUntilLongBreak: number;
}

export interface PomodoroSession {
  id: string;
  dateISO: string; // yyyy-mm-dd
  type: PomodoroPhase;
  durationMin: number;
  completedAt: string; // ISO timestamp
}

export type Priority = "low" | "med" | "high";

export interface Task {
  id: string;
  text: string;
  done: boolean;
  priority: Priority;
  createdAt: string;
  dateISO?: string;
  removedAt?: string;
  completedAt: string | null;
}

export interface CodingPlatform {
  id: string;
  name: string;
  easy: number;
  medium: number;
  hard: number;
  colorHex: string;
}

export interface CodingLogEntry {
  id: string;
  dateISO: string;
  platformId: string;
  count: number;
  note: string;
}

export type SkillStatus = "not-started" | "in-progress" | "done";

export interface Skill {
  id: string;
  name: string;
  status: SkillStatus;
  notes: string;
  updatedAt: string;
}

export interface ReadingLogEntry {
  id: string;
  dateISO: string;
  minutes: number;
  title: string;
  notes: string;
}
