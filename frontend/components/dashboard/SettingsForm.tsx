"use client";
import { useState } from "react";
import { Card, Notice, PageHeader, SectionTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { DISCLAIMER } from "@/lib/config";
import { applyTheme, useSettings, type Settings } from "@/lib/progress";
import { removeStored } from "@/lib/storage";

const BANDS = Array.from({ length: 11 }, (_, i) => 4 + i * 0.5);

export function SettingsForm() {
  const [s, update] = useSettings();
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);

  function clearAll() {
    Object.keys(localStorage).filter((k) => k.startsWith("ielts.")).forEach((k) => removeStored(k));
    Object.keys(sessionStorage).filter((k) => k.startsWith("ielts.")).forEach((k) => sessionStorage.removeItem(k));
    setConfirm(false);
    setCleared(true);
  }

  return (
    <>
      <PageHeader title="Settings" description="Stored in this browser. Accounts and cloud sync arrive with login (milestone 2)." />
      <div className="max-w-2xl space-y-6">
        <Card className="space-y-5 p-5">
          <SectionTitle title="Goals" />
          <label className="flex items-center justify-between gap-4 text-sm">
            <span>Target band score</span>
            <select value={s.targetBand} onChange={(e) => update({ targetBand: Number(e.target.value) })} className="h-9 rounded-md border border-line bg-surface px-2">
              {BANDS.map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}
            </select>
          </label>
          <label className="flex items-center justify-between gap-4 text-sm">
            <span>Weekly study goal (minutes)</span>
            <input type="number" min={30} max={2000} step={30} value={s.weeklyGoalMinutes} onChange={(e) => update({ weeklyGoalMinutes: Math.max(30, Number(e.target.value) || 30) })} className="h-9 w-28 rounded-md border border-line bg-surface px-2" />
          </label>
        </Card>
        <Card className="space-y-5 p-5">
          <SectionTitle title="Appearance" />
          <fieldset className="flex gap-2" aria-label="Theme">
            {(["system", "light", "dark"] as Settings["theme"][]).map((t) => (
              <label key={t} className={`cursor-pointer rounded-lg border px-4 py-2 text-sm capitalize ${s.theme === t ? "border-primary bg-primary-soft" : "border-line"}`}>
                <input type="radio" name="theme" className="sr-only" checked={s.theme === t} onChange={() => { update({ theme: t }); applyTheme(t); }} />
                {t}
              </label>
            ))}
          </fieldset>
        </Card>
        <Card className="space-y-4 p-5">
          <SectionTitle title="Test defaults" />
          <label className="flex items-center justify-between gap-4 text-sm">
            <span>Timed practice by default</span>
            <input type="checkbox" checked={s.timedByDefault} onChange={(e) => update({ timedByDefault: e.target.checked })} className="h-4 w-4 accent-[var(--primary)]" />
          </label>
          <label className="flex items-center justify-between gap-4 text-sm">
            <span>Listening: play each recording once (exam conditions)</span>
            <input type="checkbox" checked={s.strictListening} onChange={(e) => update({ strictListening: e.target.checked })} className="h-4 w-4 accent-[var(--primary)]" />
          </label>
        </Card>
        <Card className="space-y-3 p-5">
          <SectionTitle title="Data in this browser" />
          <p className="text-sm text-muted">Practice attempts, drafts, vocabulary and speaking sessions live in this browser. Submitted essays are stored in the database and are not removed by this.</p>
          <Button variant="danger" onClick={() => setConfirm(true)}>Clear local practice data</Button>
          {cleared && <Notice tone="success">Local data cleared.</Notice>}
        </Card>
        <p className="text-xs text-muted">{DISCLAIMER}</p>
      </div>
      <ConfirmationDialog open={confirm} title="Clear all local data?" tone="danger" confirmLabel="Clear data" onCancel={() => setConfirm(false)} onConfirm={clearAll}>
        This removes attempts, drafts, settings and saved vocabulary from this browser. It cannot be undone.
      </ConfirmationDialog>
    </>
  );
}
