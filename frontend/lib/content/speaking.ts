// ORIGINAL demo speaking content written for IELTS Mentor.
export type SpeakingStep = {
  part: 1 | 2 | 3;
  prompt: string;
  topic: string;
  cue?: { points: string[] };
};

const PART1 = [
  { topic: "Hometown", qs: ["Where is your hometown?", "What do you like most about living there?", "Has your hometown changed much since you were a child?"] },
  { topic: "Free time", qs: ["What do you usually do in your free time?", "Do you prefer spending free time alone or with other people? Why?", "Is there a hobby you would like to try in the future?"] },
];

const CUE_CARDS = [
  { topic: "A book or film", prompt: "Describe a book or film that taught you something important.", points: ["what it was", "when you read or watched it", "what you learnt from it", "and explain why it was important to you."], part3: ["Why do some people prefer films to books?", "How has the way people read changed in recent years?", "Should schools make students read classic literature? Why or why not?", "Do you think stories can change the way people behave?"] },
  { topic: "A place", prompt: "Describe a place in your country where you feel relaxed.", points: ["where it is", "how often you go there", "what you do there", "and explain why it helps you relax."], part3: ["Why do people need quiet places in cities?", "How do natural places benefit people's health?", "Should governments spend more on public parks?", "How might holidays change in the future?"] },
  { topic: "A teacher", prompt: "Describe a teacher who influenced you.", points: ["who the teacher was", "what subject they taught", "what made them special", "and explain how they influenced you."], part3: ["What qualities make a good teacher?", "How has technology changed teaching?", "Is it better to learn from a teacher or from the internet?", "Should teachers be paid more? Why?"] },
];

export const SPEAKING_CARD_COUNT = CUE_CARDS.length;

export function buildSteps(parts: (1 | 2 | 3)[], card = 0): SpeakingStep[] {
  const c = CUE_CARDS[card % CUE_CARDS.length];
  const steps: SpeakingStep[] = [];
  if (parts.includes(1)) PART1.forEach((t) => t.qs.forEach((p) => steps.push({ part: 1, prompt: p, topic: t.topic })));
  if (parts.includes(2)) steps.push({ part: 2, prompt: c.prompt, topic: c.topic, cue: { points: c.points } });
  if (parts.includes(3)) c.part3.forEach((p) => steps.push({ part: 3, prompt: p, topic: c.topic }));
  return steps;
}
