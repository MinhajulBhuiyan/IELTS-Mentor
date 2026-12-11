// Simple, honest transcript statistics. These are counts, NOT band scores.
const FILLERS = ["um", "uh", "er", "erm", "like", "you know", "i mean", "basically", "actually", "sort of", "kind of", "well"];
const STOP = new Set("a an the and or but so of to in on at for with is are was were be been it this that i you he she we they my your his her our their me him them as by from not no yes do does did have has had will would can could just very really also than then there here what which who when where why how about if more most some any".split(" "));

export type Analysis = {
  words: number;
  wpm: number | null;
  fillers: { word: string; count: number }[];
  fillerTotal: number;
  repeated: { word: string; count: number }[];
  lexicalDiversity: number; // unique / total (0-1)
  avgWordsPerAnswer: number;
};

export function analyse(answers: { transcript: string; durationSec: number }[]): Analysis {
  const text = answers.map((a) => a.transcript).join(" ").toLowerCase();
  const tokens = text.match(/[a-z']+/g) ?? [];
  const words = tokens.length;
  const seconds = answers.reduce((s, a) => s + a.durationSec, 0);
  const joined = ` ${tokens.join(" ")} `;
  const fillers = FILLERS.map((f) => ({ word: f, count: joined.split(` ${f} `).length - 1 })).filter((f) => f.count > 0).sort((a, b) => b.count - a.count);
  const freq = new Map<string, number>();
  tokens.filter((t) => t.length > 3 && !STOP.has(t)).forEach((t) => freq.set(t, (freq.get(t) ?? 0) + 1));
  const repeated = [...freq.entries()].filter(([, c]) => c >= 3).map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count).slice(0, 6);
  return {
    words,
    wpm: seconds > 0 && words > 0 ? Math.round((words / seconds) * 60) : null,
    fillers,
    fillerTotal: fillers.reduce((s, f) => s + f.count, 0),
    repeated,
    lexicalDiversity: words ? new Set(tokens).size / words : 0,
    avgWordsPerAnswer: answers.length ? Math.round(words / answers.length) : 0,
  };
}

export function suggestions(a: Analysis, part2Words: number | null): string[] {
  const out: string[] = [];
  if (a.words === 0) return ["No transcript was captured, so no suggestions can be made. Use Chrome or Edge for live transcription, or type your answers."];
  if (a.fillerTotal / a.words > 0.04) out.push("You used many filler words. Practise a short silent pause instead of “um” or “like”.");
  if (a.avgWordsPerAnswer < 25) out.push("Answers were short on average. Extend each one with a reason and a short example.");
  if (a.repeated.length) out.push(`You repeated ${a.repeated.slice(0, 3).map((r) => `“${r.word}”`).join(", ")}. Prepare synonyms for common topic words.`);
  if (a.lexicalDiversity < 0.45) out.push("Vocabulary variety looks limited. Learn topic collocations in the Vocabulary section.");
  if (part2Words !== null && part2Words < 120) out.push("Your Part 2 talk was under about 120 words. Aim to keep going for the full two minutes using the cue-card points.");
  if (a.wpm !== null && a.wpm < 90) out.push("Your speaking pace was slow. Practise linking ideas so you speak in longer stretches.");
  if (out.length === 0) out.push("No obvious issues from these simple counts. Keep practising with new topics.");
  return out;
}
