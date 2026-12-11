import { Flag } from "lucide-react";
import { cn } from "@/lib/utils";

export function FlagButton({ flagged, onToggle, label }: { flagged: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={flagged}
      aria-label={`${flagged ? "Remove flag from" : "Flag for review:"} ${label}`}
      className={cn("rounded-md p-1.5 transition-colors", flagged ? "bg-warning-soft text-warning" : "text-muted hover:bg-surface-2")}
    >
      <Flag className={cn("h-4 w-4", flagged && "fill-current")} />
    </button>
  );
}
