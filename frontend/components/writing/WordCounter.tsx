import { Check } from "lucide-react";
import { Progress } from "@/components/ui/Card";

export function WordCounter({ words, chars, min }: { words: number; chars: number; min: number }) {
  const reached = words >= min;
  return (
    <div className="flex min-w-48 flex-col gap-1" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium tabular-nums">{words} words</span>
        <span className={reached ? "flex items-center gap-1 text-success" : "text-muted"}>
          {reached ? <Check className="h-3.5 w-3.5" /> : null}
          {reached ? "Minimum reached" : `${min - words} to go (min ${min})`}
        </span>
      </div>
      <Progress value={(words / min) * 100} tone={reached ? "success" : "primary"} label="Word count progress" />
      <span className="text-[11px] text-muted">{chars} characters</span>
    </div>
  );
}
