import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";

export function SubmitDialog({
  open,
  unanswered,
  flagged,
  onCancel,
  onConfirm,
  onGo,
}: {
  open: boolean;
  unanswered: number[];
  flagged: number[];
  onCancel: () => void;
  onConfirm: () => void;
  onGo: (n: number) => void;
}) {
  const link = (n: number) => (
    <button key={n} className="mr-1.5 rounded bg-surface-2 px-1.5 text-xs font-medium text-ink underline" onClick={() => onGo(n)}>
      {n}
    </button>
  );
  return (
    <ConfirmationDialog open={open} title="Review before you submit" confirmLabel="Submit answers" cancelLabel="Keep working" onCancel={onCancel} onConfirm={onConfirm}>
      <div className="space-y-3">
        <p>
          {unanswered.length === 0 ? "You have answered every question." : `You have ${unanswered.length} unanswered question${unanswered.length === 1 ? "" : "s"}:`}
        </p>
        {unanswered.length > 0 && <p>{unanswered.map(link)}</p>}
        {flagged.length > 0 && (
          <>
            <p>Flagged for review:</p>
            <p>{flagged.map(link)}</p>
          </>
        )}
        <p>You cannot change your answers after submitting.</p>
      </div>
    </ConfirmationDialog>
  );
}
