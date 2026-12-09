export type SculptureSlot =
  | "none"
  | "ch4-signets"
  | "ch4-rifle"
  | "ch5-mirror"
  | "ch5-locket"
  | "ch6-medallion"
  | "ch6-colonnade"
  | "ch7-astrolabe"
  | "ch7-helix"
  | "ch8-caesura"
  | "ch8-pedestal"
  | "ch9-helix"
  | "ch9-hourglass";

export const ACTIVE_SLOTS = [
  "ch4-signets",
  "ch4-rifle",
  "ch5-mirror",
  "ch5-locket",
  "ch6-medallion",
  "ch6-colonnade",
  "ch7-astrolabe",
  "ch7-helix",
  "ch8-caesura",
  "ch8-pedestal",
  "ch9-helix",
  "ch9-hourglass",
] as const;

export type ActiveSculptureSlot = (typeof ACTIVE_SLOTS)[number];

export interface ScrollState {
  globalProgress: number;
  scrollVelocity: number;
  s1: number; // Chapter I: Hero Book
  s2: number; // Chapter II: Open Book Spread 1 (Thesis)
  s3: number; // Chapter III: Open Book Spread 2 (Both Poems)
  s4: number; // Chapter IV: Core Idea I - "a lineage"
  s5: number; // Chapter V: Core Idea I - "Passed Down"
  s6: number; // Chapter VI: Core Idea II - "a lineage"
  s7: number; // Chapter VII: Core Idea II - "Passed Down"
  s8: number; // Chapter VIII: Core Idea III - "a lineage"
  s9: number; // Chapter IX: Core Idea III - "Passed Down"
  s10: number; // Chapter X: Closing Synthesis (Returning Book)
  activeChapter: number;
}

export const scrollStore: ScrollState = {
  globalProgress: 0,
  scrollVelocity: 0,
  s1: 0,
  s2: 0,
  s3: 0,
  s4: 0,
  s5: 0,
  s6: 0,
  s7: 0,
  s8: 0,
  s9: 0,
  s10: 0,
  activeChapter: 1,
};

// Continuous 0..1 scrubbed progress for each sculpture's exact DOM slide group
export const slotProgress: Record<ActiveSculptureSlot, number> = {
  "ch4-signets": 0,
  "ch4-rifle": 0,
  "ch5-mirror": 0,
  "ch5-locket": 0,
  "ch6-medallion": 0,
  "ch6-colonnade": 0,
  "ch7-astrolabe": 0,
  "ch7-helix": 0,
  "ch8-caesura": 0,
  "ch8-pedestal": 0,
  "ch9-helix": 0,
  "ch9-hourglass": 0,
};

// Frame-rate independent silky damped mirror of s1..s10 & per-slot scrubbed progress
export const smoothScroll = {
  s1: 0,
  s2: 0,
  s3: 0,
  s4: 0,
  s5: 0,
  s6: 0,
  s7: 0,
  s8: 0,
  s9: 0,
  s10: 0,
};

export const smoothSlotProgress: Record<ActiveSculptureSlot, number> = {
  "ch4-signets": 0,
  "ch4-rifle": 0,
  "ch5-mirror": 0,
  "ch5-locket": 0,
  "ch6-medallion": 0,
  "ch6-colonnade": 0,
  "ch7-astrolabe": 0,
  "ch7-helix": 0,
  "ch8-caesura": 0,
  "ch8-pedestal": 0,
  "ch9-helix": 0,
  "ch9-hourglass": 0,
};

const SMOOTH_KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"] as const;

export function dampSmoothScroll(delta: number, lambda = 6.0) {
  const dt = Math.min(delta, 0.05);
  const factor = 1 - Math.exp(-lambda * dt);

  for (const key of SMOOTH_KEYS) {
    const target = Math.max(0, Math.min(1, scrollStore[key]));
    const next = smoothScroll[key] + (target - smoothScroll[key]) * factor;
    smoothScroll[key] = Math.abs(target - next) < 0.0001 ? target : next;
  }

  for (const slot of ACTIVE_SLOTS) {
    const target = Math.max(0, Math.min(1, slotProgress[slot]));
    const cur = smoothSlotProgress[slot];
    const next = cur + (target - cur) * factor;
    smoothSlotProgress[slot] = Math.abs(target - next) < 0.0001 ? target : next;
  }
}

export function setSlotProgress(slot: ActiveSculptureSlot, progress: number) {
  slotProgress[slot] = Math.max(0, Math.min(1, progress));
}

type ChapterListener = (chapter: number) => void;
const listeners = new Set<ChapterListener>();

export function setActiveChapter(chapter: number) {
  if (scrollStore.activeChapter !== chapter) {
    scrollStore.activeChapter = chapter;
    listeners.forEach((listener) => listener(chapter));
  }
}

export function subscribeActiveChapter(listener: ChapterListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
