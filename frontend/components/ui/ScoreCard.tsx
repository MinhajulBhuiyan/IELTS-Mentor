import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export function BandScoreCard({
  label,
  band,
  caption,
  size = "md",
}: {
  label: string;
  band?: number;
  caption?: string;
  size?: "md" | "lg";
}) {
  return (
    <Card className="p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className={cn("mt-1 font-semibold tabular-nums", size === "lg" ? "text-5xl" : "text-3xl", band === undefined && "text-muted")}>
        {band === undefined ? "—" : band.toFixed(1)}
      </p>
      {caption && <p className="mt-1 text-xs text-muted">{caption}</p>}
    </Card>
  );
}

export function FeedbackCard({
  title,
  tone = "neutral",
  children,
}: {
  title: string;
  tone?: "neutral" | "success" | "warning" | "danger";
  children: React.ReactNode;
}) {
  const bar = { neutral: "bg-line", success: "bg-success", warning: "bg-warning", danger: "bg-danger" }[tone];
  return (
    <Card className="overflow-hidden">
      <div className={cn("h-1", bar)} />
      <div className="p-4">
        <h3 className="mb-2 text-sm font-semibold">{title}</h3>
        <div className="text-sm leading-relaxed text-muted">{children}</div>
      </div>
    </Card>
  );
}
