// Only the public API address lives here. No secret keys in frontend code.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Essay = {
  id: string;
  module: "academic" | "general";
  task: "task1" | "task2";
  prompt: string;
  text: string;
  word_count: number;
  created_at: string;
};

export type EssayInput = Pick<Essay, "module" | "task" | "prompt" | "text">;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export const listEssays = () => request<Essay[]>("/essays");
export const createEssay = (body: EssayInput) =>
  request<Essay>("/essays", { method: "POST", body: JSON.stringify(body) });
