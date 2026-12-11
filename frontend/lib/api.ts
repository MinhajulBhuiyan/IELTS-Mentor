// Only the public API address lives here. No secret keys in frontend code.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// Mirrors backend/app/schemas.py (EssayCreate / EssayOut).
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

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers: { "Content-Type": "application/json" }, cache: "no-store" });
  } catch {
    throw new ApiError("Cannot reach the server. Check that the backend is running and your internet connection.");
  }
  if (!res.ok) {
    throw new ApiError(res.status === 404 ? "Not found." : res.status === 422 ? "The server rejected the input. Check the fields." : `Request failed (${res.status}).`, res.status);
  }
  return res.json();
}

export const listEssays = () => request<Essay[]>("/essays");
export const getEssay = (id: string) => request<Essay>(`/essays/${id}`);
export const createEssay = (body: EssayInput) => request<Essay>("/essays", { method: "POST", body: JSON.stringify(body) });
