"use client";
import { readStored, useStored, writeStored } from "@/lib/storage";

export type Skill = "listening" | "reading" | "writing" | "speaking";

export type Attempt = {
  id: string;
  kind: Skill | "mock";
  title: string;
  at: string; // ISO date
  durationSec: number;
  score?: number; // raw correct answers
  total?: number;
  band?: number; // only set for objectively marked tests (Listening/Reading)
  byType?: Record<string, { correct: number; total: number }>;
  essayId?: string; // writing: id in the backend
  wordCount?: number;
  note?: string;
};

const ATTEMPTS_KEY = "ielts.attempts";
const NONE: Attempt[] = [];

export function useAttempts() {
  return useStored<Attempt[]>(ATTEMPTS_KEY, NONE)[0];
}

export function addAttempt(a: Omit<Attempt, "id" | "at"> & { id?: string }) {
  const list = readStored<Attempt[]>(ATTEMPTS_KEY, NONE);
  const attempt: Attempt = { ...a, id: a.id ?? crypto.randomUUID(), at: new Date().toISOString() };
  writeStored(ATTEMPTS_KEY, [attempt, ...list].slice(0, 200));
  return attempt;
}

export type Settings = {
  targetBand: number;
  theme: "system" | "light" | "dark";
  strictListening: boolean; // recordings play once
  timedByDefault: boolean;
  weeklyGoalMinutes: number;
};
export const DEFAULT_SETTINGS: Settings = {
  targetBand: 7,
  theme: "system",
  strictListening: false,
  timedByDefault: true,
  weeklyGoalMinutes: 300,
};

export function useSettings() {
  const [s, set] = useStored<Settings>("ielts.settings", DEFAULT_SETTINGS);
  return [{ ...DEFAULT_SETTINGS, ...s }, (patch: Partial<Settings>) => set((p) => ({ ...DEFAULT_SETTINGS, ...p, ...patch }))] as const;
}

export function applyTheme(theme: Settings["theme"]) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

/** Aggregate helpers used by dashboard and progress page (real data only). */
export function latestBand(attempts: Attempt[], kind: Skill): number | undefined {
  return attempts.find((a) => a.kind === kind && a.band !== undefined)?.band;
}

export function streakDays(attempts: Attempt[]): number {
  const days = new Set(attempts.map((a) => new Date(a.at).toDateString()));
  let streak = 0;
  const d = new Date();
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1); // today not yet practised: streak may still be alive
  while (days.has(d.toDateString())) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function minutesThisWeek(attempts: Attempt[]): number {
  const start = new Date();
  start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  return Math.round(attempts.filter((a) => new Date(a.at) >= start).reduce((s, a) => s + a.durationSec, 0) / 60);
}

export function typeAccuracy(attempts: Attempt[]): { type: string; correct: number; total: number }[] {
  const acc: Record<string, { correct: number; total: number }> = {};
  for (const a of attempts) {
    for (const [t, v] of Object.entries(a.byType ?? {})) {
      acc[t] ??= { correct: 0, total: 0 };
      acc[t].correct += v.correct;
      acc[t].total += v.total;
    }
  }
  return Object.entries(acc).map(([type, v]) => ({ type, ...v }));
}
