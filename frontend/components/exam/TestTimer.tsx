"use client";
import { Clock } from "lucide-react";
import { cn, formatClock } from "@/lib/utils";

export function TestTimer({ remaining, elapsed }: { remaining: number | null; elapsed: number }) {
  const timed = remaining !== null;
  const low = timed && remaining <= 300;
  return (
    <div
      className={cn("flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-sm tabular-nums", low ? "border-danger bg-danger-soft text-danger" : "border-line bg-surface")}
      role="timer"
      aria-label={timed ? "Time remaining" : "Time elapsed (untimed practice)"}
    >
      <Clock className="h-4 w-4" />
      {formatClock(timed ? remaining : elapsed)}
      <span className="font-sans text-xs text-muted">{timed ? "left" : "elapsed"}</span>
    </div>
  );
}
