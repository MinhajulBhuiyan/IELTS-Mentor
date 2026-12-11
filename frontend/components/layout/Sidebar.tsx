"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { NAV_GROUPS } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function Sidebar({ collapsed, mobileOpen, onCloseMobile, onToggleCollapse }: { collapsed: boolean; mobileOpen: boolean; onCloseMobile: () => void; onToggleCollapse: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={onCloseMobile} aria-hidden />}
      <aside
        aria-label="Primary"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-side text-white transition-all duration-200",
          "w-64 -translate-x-full lg:translate-x-0",
          mobileOpen && "translate-x-0",
          collapsed && "lg:w-[72px]",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight" onClick={onCloseMobile}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b7cfa] to-[#7c5cf0] shadow-lg shadow-black/30">
              <GraduationCap className="h-5 w-5 text-white" />
            </span>
            <span className={cn("leading-tight", collapsed && "lg:hidden")}>
              IELTS Mentor
              <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-white/45">Academic</span>
            </span>
          </Link>
          <button className="rounded-md p-1 text-white/60 hover:bg-white/10 lg:hidden" onClick={onCloseMobile} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((g) => (
            <div key={g.label}>
              <p className={cn("mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35", collapsed && "lg:hidden")}>{g.label}</p>
              <div className="space-y-0.5">
                {g.items.map(({ href, label, icon: Icon }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={onCloseMobile}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                      className={cn(
                        "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active ? "bg-white/12 text-white" : "text-white/65 hover:bg-white/7 hover:text-white",
                        collapsed && "lg:justify-center lg:px-0",
                      )}
                    >
                      {active && <span className="absolute -left-3 top-1.5 h-6 w-1 rounded-r-full bg-[#7b97ff]" />}
                      <Icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-[#9db2ff]")} />
                      <span className={cn(collapsed && "lg:hidden")}>{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link href="/settings" onClick={onCloseMobile} className={cn("flex items-center gap-3 rounded-lg p-2 hover:bg-white/8", collapsed && "lg:justify-center")}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-semibold">G</span>
            <span className={cn("min-w-0 text-sm", collapsed && "lg:hidden")}>
              <span className="block truncate font-medium">Guest learner</span>
              <span className="block truncate text-xs text-white/50">Login arrives in milestone 2</span>
            </span>
          </Link>
          <button
            onClick={onToggleCollapse}
            className="mt-1 hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/55 hover:bg-white/8 hover:text-white lg:flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="mx-auto h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            {!collapsed && "Collapse"}
          </button>
        </div>
      </aside>
    </>
  );
}
