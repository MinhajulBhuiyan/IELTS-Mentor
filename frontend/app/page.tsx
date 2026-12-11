"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { createEssay, listEssays, type Essay, type EssayInput } from "@/lib/api";

const LABELS = {
  academic: "Academic",
  general: "General Training",
  task1: "Task 1",
  task2: "Task 2",
} as const;

export default function Home() {
  const [essays, setEssays] = useState<Essay[]>([]);
  const [module, setModule] = useState<EssayInput["module"]>("academic");
  const [task, setTask] = useState<EssayInput["task"]>("task2");
  const [prompt, setPrompt] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setEssays(await listEssays());
    } catch {
      setError("Could not load saved essays. Is the backend running?");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await createEssay({ module, task, prompt, text });
      setText("");
      setPrompt("");
      await refresh();
    } catch {
      setError("Could not save the essay. Check the fields and try again.");
    } finally {
      setBusy(false);
    }
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <main>
      <h1>IELTS Mentor</h1>
      <p className="muted">Submit a practice essay and keep it saved. Test data only for now.</p>

      <form onSubmit={onSubmit}>
        <div className="row">
          <label>
            Test type
            <select value={module} onChange={(e) => setModule(e.target.value as EssayInput["module"])}>
              <option value="academic">Academic</option>
              <option value="general">General Training</option>
            </select>
          </label>
          <label>
            Task
            <select value={task} onChange={(e) => setTask(e.target.value as EssayInput["task"])}>
              <option value="task1">Task 1</option>
              <option value="task2">Task 2</option>
            </select>
          </label>
        </div>
        <label>
          Question / prompt
          <textarea rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} required maxLength={2000} />
        </label>
        <label>
          Your essay <span className="muted">({words} words)</span>
          <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} required maxLength={20000} />
        </label>
        <button disabled={busy || !text.trim() || !prompt.trim()}>{busy ? "Saving…" : "Save essay"}</button>
        {error && <p className="error">{error}</p>}
      </form>

      <h2>Saved essays</h2>
      {essays.length === 0 && <p className="muted">Nothing saved yet.</p>}
      <ul>
        {essays.map((e) => (
          <li key={e.id}>
            <strong>
              {LABELS[e.module]} · {LABELS[e.task]}
            </strong>
            <span className="muted">
              {" "}
              · {e.word_count} words · {new Date(e.created_at).toLocaleString()}
            </span>
            <p className="muted">{e.prompt}</p>
            <details>
              <summary>Show essay</summary>
              <p className="essay">{e.text}</p>
            </details>
          </li>
        ))}
      </ul>

      <footer>
        IELTS Mentor is not affiliated with or endorsed by the official IELTS test or its owners.
      </footer>
    </main>
  );
}
