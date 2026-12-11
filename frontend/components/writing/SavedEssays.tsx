"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FileText, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, EmptyState, LoadingState, Notice } from "@/components/ui/Card";
import { listEssays, type Essay } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export function useEssays() {
  const [state, setState] = useState<{ essays: Essay[] | null; error: string }>({ essays: null, error: "" });
  const load = useCallback(async () => {
    try {
      setState({ essays: await listEssays(), error: "" });
    } catch (e) {
      setState({ essays: [], error: e instanceof Error ? e.message : "Failed to load essays" });
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);
  return { ...state, reload: load };
}

export function SavedEssays({ limit }: { limit?: number }) {
  const { essays, error, reload } = useEssays();
  if (essays === null) return <LoadingState label="Loading saved essays…" />;
  const rows = limit ? essays.slice(0, limit) : essays;
  return (
    <div className="space-y-3">
      {error && (
        <Notice tone="danger" title="Could not load saved essays">
          {error}{" "}
          <button className="inline-flex items-center gap-1 underline" onClick={() => void reload()}>
            <RefreshCw className="h-3.5 w-3.5" /> Try again
          </button>
        </Notice>
      )}
      {!error && rows.length === 0 && <EmptyState icon={FileText} title="No saved essays yet" description="Pick a task above and submit your writing. It will be stored in the database and stay here after a refresh." />}
      {rows.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {rows.map((e) => (
            <li key={e.id}>
              <Link href={`/writing/essays/${e.id}`} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-surface-2">
                <Badge tone={e.task === "task1" ? "accent" : "primary"}>{e.task === "task1" ? "Task 1" : "Task 2"}</Badge>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{e.prompt}</span>
                  <span className="text-xs text-muted">
                    {formatDate(e.created_at)} · {e.word_count} words
                  </span>
                </span>
                <span className="text-xs text-muted">View</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {limit === undefined && (
        <Button size="sm" variant="ghost" onClick={() => void reload()}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      )}
    </div>
  );
}
