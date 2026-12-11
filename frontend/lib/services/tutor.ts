// Integration boundary for the AI Tutor. The backend has no chat endpoint yet, so this never fakes a reply.
// When one exists (e.g. POST /tutor/messages), implement `sendTutorMessage` and flip TUTOR_AVAILABLE.
export type ChatMessage = { id: string; role: "user" | "assistant"; content: string; at: string; status?: "failed" };

export const TUTOR_AVAILABLE = false;

export class TutorUnavailableError extends Error {
  constructor() {
    super("The AI Tutor service is not connected yet.");
  }
}

export async function sendTutorMessage(history: ChatMessage[]): Promise<string> {
  void history;
  throw new TutorUnavailableError();
}
