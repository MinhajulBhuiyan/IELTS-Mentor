"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/nav";
import { Menu, Moon, Sun, Target } from "lucide-react";
import { Tip } from "@/components/ui/Card";
import { applyTheme, useSettings } from "@/lib/progress";
import { useMounted } from "@/lib/storage";

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const [settings, update] = useSettings();
  const mounted = useMounted();
  const pathname = usePathname();
  const current = NAV.find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));
  const dark = mounted && document.documentElement.classList.contains("dark");

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    update({ theme: next });
    applyTheme(next);
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface/85 px-4 backdrop-blur-md sm:px-6">
      <button className="rounded-md p-2 text-muted hover:bg-surface-2 lg:hidden" onClick={onOpenMenu} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>
      <p className="hidden text-sm lg:block"><span className="text-muted">IELTS Academic</span> <span className="mx-1.5 text-line">/</span> <span className="font-medium">{current?.label ?? "Practice"}</span></p>
      <div className="flex items-center gap-2">
        <Link href="/settings" className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-surface-2">
          <Target className="h-4 w-4 text-accent" />
          Target <strong className="tabular-nums">{settings.targetBand.toFixed(1)}</strong>
        </Link>
        <Tip text={dark ? "Switch to light mode" : "Switch to dark mode"}>
          <button onClick={toggleTheme} className="rounded-lg p-2 text-muted hover:bg-surface-2" aria-label="Toggle colour theme">
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </Tip>
      </div>
    </header>
  );
}
