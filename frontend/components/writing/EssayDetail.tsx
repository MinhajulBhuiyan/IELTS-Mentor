"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { EvaluationView } from "@/components/writing/EvaluationView";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Badge, Card, LoadingState, Notice, PageHeader, SectionTitle } from "@/components/ui/Card";
import { getEssay, type Essay } from "@/lib/api";
import { EVALUATION_AVAILABLE, SAMPLE_EVALUATION, fetchEvaluation, type EssayEvaluation } from "@/lib/services/evaluation";
import { formatDate } from "@/lib/utils";

export function EssayDetail({ id }: { id: string }) {
  const [essay, setEssay] = useState<Essay | null>(null);
  const [error, setError] = useState("");
  const [evaluation, setEvaluation] = useState<EssayEvaluation | null>(null);
  const [showSample, setShowSample] = useState(false);

  useEffect(() => {
    getEssay(id)
      .then(setEssay)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not load the essay."));
    fetchEvaluation(id).then(setEvaluation, () => setEvaluation(null));
  }, [id]);

  if (error)
    return (
      <>
        <Notice tone="danger" title="Could not load this essay">{error}</Notice>
        <ButtonLink className="mt-4" variant="secondary" href="/writing"><ArrowLeft className="h-4 w-4" /> Back to Writing</ButtonLink>
      </>
    );
  if (!essay) return <LoadingState label="Loading essay…" />;

  return (
    <>
      <PageHeader
        title="Your essay"
        description={`${essay.task === "task1" ? "Task 1" : "Task 2"} · ${essay.word_count} words · saved ${formatDate(essay.created_at)}`}
        actions={<ButtonLink variant="secondary" href="/writing"><ArrowLeft className="h-4 w-4" /> All essays</ButtonLink>}
      />
      <Card className="p-5">
        <Badge tone="primary">Prompt</Badge>
        <p className="mt-2 text-sm text-muted">{essay.prompt}</p>
        <hr className="my-4 border-line" />
        <p className="whitespace-pre-wrap text-[15px] leading-7">{essay.text}</p>
      </Card>

      <section className="mt-8">
        <SectionTitle title="AI evaluation" />
        {evaluation ? (
          <EvaluationView evaluation={evaluation} />
        ) : (
          <div className="space-y-4">
            <Notice tone="warning" title="Evaluation not available yet">
              Your essay is saved safely, but the backend has no feedback endpoint yet{EVALUATION_AVAILABLE ? "" : " (milestone 3)"}. Estimated bands for the four criteria, corrections and rewrites will appear here once it exists.
            </Notice>
            <Button variant="secondary" onClick={() => setShowSample((v) => !v)}>
              <Sparkles className="h-4 w-4" /> {showSample ? "Hide" : "Preview"} the feedback layout (sample data)
            </Button>
            {showSample && <EvaluationView evaluation={SAMPLE_EVALUATION} sample />}
          </div>
        )}
      </section>
    </>
  );
}
