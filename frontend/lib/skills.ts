import { BookOpenText, Headphones, Mic, PenLine } from "lucide-react";

// Full class names so Tailwind can see them.
export const SKILLS = {
  listening: { label: "Listening", href: "/listening", icon: Headphones, text: "text-skill-listening", soft: "bg-skill-listening-soft", border: "hover:border-skill-listening" },
  reading: { label: "Reading", href: "/reading", icon: BookOpenText, text: "text-skill-reading", soft: "bg-skill-reading-soft", border: "hover:border-skill-reading" },
  writing: { label: "Writing", href: "/writing", icon: PenLine, text: "text-skill-writing", soft: "bg-skill-writing-soft", border: "hover:border-skill-writing" },
  speaking: { label: "Speaking", href: "/speaking", icon: Mic, text: "text-skill-speaking", soft: "bg-skill-speaking-soft", border: "hover:border-skill-speaking" },
} as const;
export type SkillKey = keyof typeof SKILLS;
