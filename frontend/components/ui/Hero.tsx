import { cn } from "@/lib/utils";

/** Navy banner used at the top of the main pages. */
export function Hero({ eyebrow, title, children, actions, aside, className }: { eyebrow?: string; title: string; children?: React.ReactNode; actions?: React.ReactNode; aside?: React.ReactNode; className?: string }) {
  return (
    <section className={cn("hero-bg relative overflow-hidden rounded-2xl p-6 text-white shadow-[var(--shadow-lift)] sm:p-8", className)}>
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">{eyebrow}</p>}
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          {children && <div className="mt-2 text-sm leading-relaxed text-white/75">{children}</div>}
          {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
        </div>
        {aside && <div className="flex shrink-0 gap-3">{aside}</div>}
      </div>
    </section>
  );
}

export function HeroStat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="min-w-32 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
      <p className="text-[11px] font-medium uppercase tracking-wider text-white/60">{label}</p>
      <p className="mt-0.5 text-3xl font-semibold tabular-nums">{value}</p>
      {note && <p className="text-xs text-white/60">{note}</p>}
    </div>
  );
}
