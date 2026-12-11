"use client";
import { useMounted } from "@/lib/storage";
import { LoadingState } from "@/components/ui/Card";

/** Exam screens read sessionStorage, so they render on the client only. */
export function ClientOnly({ children }: { children: React.ReactNode }) {
  const mounted = useMounted();
  return mounted ? <>{children}</> : <LoadingState label="Preparing your test…" />;
}
