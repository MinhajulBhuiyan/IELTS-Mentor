import type { LucideIcon } from "lucide-react";
import {
  BookOpenText, BotMessageSquare, ClipboardCheck, Headphones, LayoutDashboard, LineChart, Mic, PenLine, Settings, SpellCheck, Languages,
} from "lucide-react";

export const NAV_GROUPS = [
  { label: "Overview", items: [{ href: "/", label: "Dashboard", icon: LayoutDashboard }] },
  {
    label: "Practice",
    items: [
      { href: "/listening", label: "Listening", icon: Headphones },
      { href: "/reading", label: "Reading", icon: BookOpenText },
      { href: "/writing", label: "Writing", icon: PenLine },
      { href: "/speaking", label: "Speaking", icon: Mic },
      { href: "/mock", label: "Mock Tests", icon: ClipboardCheck },
    ],
  },
  {
    label: "Learn",
    items: [
      { href: "/tutor", label: "AI Tutor", icon: BotMessageSquare },
      { href: "/vocabulary", label: "Vocabulary", icon: Languages },
      { href: "/grammar", label: "Grammar", icon: SpellCheck },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/progress", label: "My Progress", icon: LineChart },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
] as const;

export type NavItem = { href: string; label: string; icon: LucideIcon };
export const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => [...g.items] as NavItem[]);
