"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";

/** Focused full-screen layout used by every test (no sidebar, like a computer-delivered exam). */
export function ExamFrame({
  title,
  subtitle,
  exitHref,
  headerRight,
  subheader,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  exitHref: string;
  headerRight?: React.ReactNode;
  subheader?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [confirmExit, setConfirmExit] = useState(false);
  return (
    <div className="flex h-screen flex-col bg-canvas">
      <header className="z-20 bg-navy text-white shadow-md">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">{title}</h1>
            {subtitle && <p className="truncate text-xs text-white/65">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2">
            {headerRight}
            <Button size="sm" variant="outline-light" onClick={() => setConfirmExit(true)}>
              <LogOut className="h-4 w-4" /> Exit
            </Button>
          </div>
        </div>
        {subheader && <div className="border-t border-white/10 bg-surface px-4 py-2 text-ink">{subheader}</div>}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {footer && <footer className="z-20 border-t border-line bg-surface px-4 py-2.5">{footer}</footer>}
      <ConfirmationDialog
        open={confirmExit}
        title="Leave this test?"
        confirmLabel="Leave test"
        tone="danger"
        onCancel={() => setConfirmExit(false)}
        onConfirm={() => router.push(exitHref)}
      >
        Your answers are kept in this browser tab, so you can come back to this test until you close the tab. The timer keeps running.
      </ConfirmationDialog>
    </div>
  );
}
