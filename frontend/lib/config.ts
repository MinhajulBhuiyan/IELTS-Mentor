// All timings (seconds) and test rules live here, not scattered through components.
export const DURATIONS = {
  listening: 30 * 60, // 30 min listening (+10 min transfer time in paper tests; computer test has review time)
  reading: 60 * 60,
  writingTask1: 20 * 60,
  writingTask2: 40 * 60,
  speakingPrep: 60,
  speakingPart2: 120,
  speakingPart1Answer: 60,
  speakingPart3Answer: 90,
} as const;

export const WRITING_MIN_WORDS = { task1: 150, task2: 250 } as const;

export const AUTOSAVE_DELAY_MS = 800;

export const DISCLAIMER =
  "IELTS Mentor is an independent practice product. It is not affiliated with or endorsed by the official IELTS test or its owners.";
export const ESTIMATE_NOTE = "Estimated practice feedback — not an official IELTS result.";
