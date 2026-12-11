"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Answers } from "@/lib/exam/types";

export type SessionState = {
  answers: Answers;
  flags: number[];
  current: number;
  startedAt: number;
  deadline: number | null;
  extra: Record<string, unknown>;
};

function load(key: string, durationSec: number | null, first: number): SessionState {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return JSON.parse(raw) as SessionState;
  } catch {
    /* fall through to a fresh session */
  }
  const now = Date.now();
  return { answers: {}, flags: [], current: first, startedAt: now, deadline: durationSec ? now + durationSec * 1000 : null, extra: {} };
}

/**
 * Holds answers, flags, the current question and the deadline for one test.
 * Persisted in sessionStorage so a refresh never loses answers or resets the clock.
 * Render only on the client (wrap in <ClientOnly>).
 */
export function useExamSession({ key, durationSec, firstQuestion = 1, onExpire }: { key: string; durationSec: number | null; firstQuestion?: number; onExpire?: () => void }) {
  const [state, setState] = useState<SessionState>(() => load(key, durationSec, firstQuestion));
  const [now, setNow] = useState(() => Date.now());
  const expired = useRef(false);
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [key, state]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = state.deadline ? Math.max(0, Math.round((state.deadline - now) / 1000)) : null;
  const elapsed = Math.max(0, Math.round((now - state.startedAt) / 1000));

  useEffect(() => {
    if (remaining === 0 && !expired.current) {
      expired.current = true;
      onExpireRef.current?.();
    }
  }, [remaining]);

  // Warn before leaving mid-test.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  const setAnswer = useCallback((n: number, value: string) => setState((s) => ({ ...s, answers: { ...s.answers, [n]: value } })), []);
  const toggleFlag = useCallback(
    (n: number) => setState((s) => ({ ...s, flags: s.flags.includes(n) ? s.flags.filter((f) => f !== n) : [...s.flags, n] })),
    [],
  );
  const setCurrent = useCallback((n: number) => setState((s) => (s.current === n ? s : { ...s, current: n })), []);
  const setExtra = useCallback((k: string, v: unknown) => setState((s) => ({ ...s, extra: { ...s.extra, [k]: v } })), []);
  const clear = useCallback(() => {
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }, [key]);

  return { ...state, remaining, elapsed, setAnswer, toggleFlag, setCurrent, setExtra, clear };
}
