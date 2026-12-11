import { SpeakingSession } from "@/components/speaking/SpeakingSession";

export default async function SpeakingSessionPage({ searchParams }: { searchParams: Promise<{ parts?: string; card?: string }> }) {
  const sp = await searchParams;
  const parts = (sp.parts ?? "1,2,3").split(",").map(Number).filter((n): n is 1 | 2 | 3 => n === 1 || n === 2 || n === 3);
  const card = sp.card && /^\d+$/.test(sp.card) ? Number(sp.card) : 0;
  return <SpeakingSession key={`${parts.join("")}-${card}`} parts={parts.length ? parts : [1, 2, 3]} card={card} />;
}
