"use client";
import { readStored, useStored, writeStored } from "@/lib/storage";

export type SpokenAnswer = { part: 1 | 2 | 3; topic: string; prompt: string; transcript: string; durationSec: number; audioId?: string; typed?: boolean };
export type SpeakingSession = { id: string; at: string; answers: SpokenAnswer[]; notes: string; voice: boolean };

const IDX = "ielts.speaking.index";
const NONE: { id: string; at: string; answers: number; words: number }[] = [];

// Audio blobs cannot be kept in localStorage; they stay in memory until the tab is closed.
const audio = new Map<string, string>();
export const saveAudio = (id: string, url: string) => audio.set(id, url);
export const getAudio = (id?: string) => (id ? audio.get(id) : undefined);

export function saveSession(s: SpeakingSession) {
  writeStored(`ielts.speaking.${s.id}`, s);
  const words = s.answers.reduce((n, a) => n + (a.transcript.trim() ? a.transcript.trim().split(/\s+/).length : 0), 0);
  writeStored(IDX, [{ id: s.id, at: s.at, answers: s.answers.length, words }, ...readStored(IDX, NONE)].slice(0, 30));
}
export const loadSession = (id: string) => readStored<SpeakingSession | null>(`ielts.speaking.${id}`, null);
export const useSpeakingIndex = () => useStored(IDX, NONE)[0];
