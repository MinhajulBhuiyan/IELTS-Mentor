"use client";
import { useRef, useState } from "react";
import { BotMessageSquare, MessageSquarePlus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState, Notice, PageHeader } from "@/components/ui/Card";
import { sendTutorMessage, TUTOR_AVAILABLE, type ChatMessage } from "@/lib/services/tutor";
import { useMounted, useStored } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Chat = { id: string; title: string; messages: ChatMessage[] };
const NONE: Chat[] = [];

const STARTERS = [
  "How do I improve my Writing Task 2 introduction?",
  "Explain the difference between True, False and Not Given.",
  "Give me tips for Speaking Part 2.",
  "What is the difference between 'affect' and 'effect'?",
  "How should I plan my time in Reading?",
  "What listening strategies work for map questions?",
];

export function TutorChat() {
  const mounted = useMounted();
  const [chats, setChats] = useStored<Chat[]>("ielts.tutor.chats", NONE);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  if (!mounted) return null;

  const active = chats.find((c) => c.id === activeId) ?? chats[0];

  function newChat() {
    const c: Chat = { id: crypto.randomUUID(), title: "New conversation", messages: [] };
    setChats((p) => [c, ...p]);
    setActiveId(c.id);
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const chatId = active?.id ?? crypto.randomUUID();
    const msg: ChatMessage = { id: crypto.randomUUID(), role: "user", content, at: new Date().toISOString() };
    setChats((p) => (p.some((c) => c.id === chatId) ? p.map((c) => (c.id === chatId ? { ...c, title: c.messages.length ? c.title : content.slice(0, 40), messages: [...c.messages, msg] } : c)) : [{ id: chatId, title: content.slice(0, 40), messages: [msg] }, ...p]));
    setActiveId(chatId);
    setInput("");
    setBusy(true);
    try {
      const history = [...(active?.messages ?? []), msg];
      const reply = await sendTutorMessage(history);
      const a: ChatMessage = { id: crypto.randomUUID(), role: "assistant", content: reply, at: new Date().toISOString() };
      setChats((p) => p.map((c) => (c.id === chatId ? { ...c, messages: [...c.messages, a] } : c)));
    } catch {
      setChats((p) => p.map((c) => (c.id === chatId ? { ...c, messages: c.messages.map((m) => (m.id === msg.id ? { ...m, status: "failed" } : m)) } : c)));
    } finally {
      setBusy(false);
      setTimeout(() => bottom.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  return (
    <>
      <PageHeader title="AI Tutor" description="Ask IELTS questions about writing, speaking, vocabulary, grammar and test strategy." />
      {!TUTOR_AVAILABLE && (
        <div className="mb-4">
          <Notice tone="warning" title="Tutor service not connected">
            The backend has no chat endpoint yet, so replies are not available and nothing is invented. You can already prepare conversations: messages are kept here and marked as not sent.
          </Notice>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <Card className="p-3">
          <Button size="sm" className="w-full" onClick={newChat}><MessageSquarePlus className="h-4 w-4" /> New conversation</Button>
          <ul className="mt-3 space-y-1">
            {chats.length === 0 && <li className="px-2 py-3 text-xs text-muted">No conversations yet.</li>}
            {chats.map((c) => (
              <li key={c.id} className="flex items-center gap-1">
                <button onClick={() => setActiveId(c.id)} className={cn("min-w-0 flex-1 truncate rounded-md px-2 py-1.5 text-left text-sm", c.id === active?.id ? "bg-primary-soft text-primary" : "hover:bg-surface-2")}>{c.title}</button>
                <button aria-label={`Delete conversation ${c.title}`} onClick={() => setChats((p) => p.filter((x) => x.id !== c.id))} className="rounded p-1 text-muted hover:bg-surface-2"><Trash2 className="h-3.5 w-3.5" /></button>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="flex min-h-[60vh] flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {!active || active.messages.length === 0 ? (
              <div className="space-y-4">
                <EmptyState icon={BotMessageSquare} title="Start a conversation" description="Pick a starter or type your own question." />
                <div className="flex flex-wrap justify-center gap-2">
                  {STARTERS.map((s) => <button key={s} onClick={() => setInput(s)} className="rounded-full border border-line px-3 py-1.5 text-xs hover:bg-surface-2">{s}</button>)}
                </div>
              </div>
            ) : (
              active.messages.map((m) => (
                <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[85%] rounded-2xl px-4 py-2 text-sm", m.role === "user" ? "bg-primary text-primary-ink" : "bg-surface-2")}>
                    <p className="whitespace-pre-wrap">{m.content}</p>
                    {m.status === "failed" && (
                      <p className="mt-1 flex items-center gap-2 text-xs opacity-80">
                        Not sent — tutor service not connected.
                        <button className="underline" onClick={() => void send(m.content)}>Retry</button>
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={bottom} />
          </div>
          <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
            <label htmlFor="tutor-input" className="sr-only">Message</label>
            <input id="tutor-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about IELTS…" className="h-10 flex-1 rounded-lg border border-line bg-surface px-3 text-sm" />
            <Button type="submit" disabled={busy || !input.trim()}><Send className="h-4 w-4" /> Send</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
