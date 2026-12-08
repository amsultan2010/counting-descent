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

export const SCULPTURE_SLOTS: readonly SculptureSlot[] = [
  "none",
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
  activeSculpture: SculptureSlot;
  // 0..1 semantic phase for the active sculpture (e.g. 0 = closed caesura / coiled threads, 1 = open caesura / unwound threads)
  activeBeatPhase: number;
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
  activeSculpture: "none",
  activeBeatPhase: 0,
};

// Frame-rate independent damped mirror of s1..s10 & exact beat-synced sculpture weights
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
  beatPhase: 0,
};

export const sculptureWeights: Record<SculptureSlot, number> = {
  none: 1,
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

export function dampSmoothScroll(delta: number, lambda = 13.5) {
  const dt = Math.min(delta, 0.05);
  const scrollFactor = 1 - Math.exp(-lambda * dt);
  for (const key of SMOOTH_KEYS) {
    const target = Math.max(0, Math.min(1, scrollStore[key]));
    const next = smoothScroll[key] + (target - smoothScroll[key]) * scrollFactor;
    smoothScroll[key] = Math.abs(target - next) < 0.0001 ? target : next;
  }

  // Smooth exponential weights across sculpture slots (sum stays ~1 so threshold > 0.50 guarantees zero overlap!)
  const slotFactor = 1 - Math.exp(-8.5 * dt);
  for (const slot of SCULPTURE_SLOTS) {
    const target = scrollStore.activeSculpture === slot ? 1 : 0;
    const cur = sculptureWeights[slot];
    const next = cur + (target - cur) * slotFactor;
    sculptureWeights[slot] = Math.abs(target - next) < 0.0002 ? target : next;
  }

  const phaseFactor = 1 - Math.exp(-5.5 * dt);
  const nextPhase = smoothScroll.beatPhase + (scrollStore.activeBeatPhase - smoothScroll.beatPhase) * phaseFactor;
  smoothScroll.beatPhase = Math.abs(scrollStore.activeBeatPhase - nextPhase) < 0.0002 ? scrollStore.activeBeatPhase : nextPhase;
}

export function setActiveSculpture(slot: SculptureSlot, phase = 0) {
  scrollStore.activeSculpture = slot;
  scrollStore.activeBeatPhase = phase;
}

type ChapterListener = (chapter: number) => void;
const listeners = new Set<ChapterListener>();

export function setActiveChapter(chapter: number) {
  if (chapter <= 3 || chapter === 10) {
    scrollStore.activeSculpture = "none";
    scrollStore.activeBeatPhase = 0;
  }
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
