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

export const SLOT_CHAPTER: Record<ActiveSculptureSlot, number> = {
  "ch4-signets": 4,
  "ch4-rifle": 4,
  "ch5-mirror": 5,
  "ch5-locket": 5,
  "ch6-medallion": 6,
  "ch6-colonnade": 6,
  "ch7-astrolabe": 7,
  "ch7-helix": 7,
  "ch8-caesura": 8,
  "ch8-pedestal": 8,
  "ch9-helix": 9,
  "ch9-hourglass": 9,
};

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
  jumpTargetChapter: number | null;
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
  jumpTargetChapter: null,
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
  const normalFactor = 1 - Math.exp(-lambda * dt);
  const exitFactor = 1 - Math.exp(-18.0 * dt);
  const jumpExitFactor = 1 - Math.exp(-24.0 * dt);
  const jumpTarget = scrollStore.jumpTargetChapter;

  for (const key of SMOOTH_KEYS) {
    const target = Math.max(0, Math.min(1, scrollStore[key]));
    const cur = smoothScroll[key];
    const isLeaving = target <= 0.001 || target >= 0.999;
    const f = jumpTarget !== null ? jumpExitFactor : isLeaving ? exitFactor : normalFactor;
    const next = cur + (target - cur) * f;
    const snapEps = isLeaving ? 0.002 : 0.0001;
    smoothScroll[key] = Math.abs(target - next) < snapEps ? target : next;
  }

  for (const slot of ACTIVE_SLOTS) {
    const cur = smoothSlotProgress[slot];
    let target = Math.max(0, Math.min(1, slotProgress[slot]));
    let f = normalFactor;
    let snapEps = 0.0001;

    if (jumpTarget !== null && SLOT_CHAPTER[slot] !== jumpTarget) {
      // Clear non-target chapters immediately during programmatic chapter jumps
      target = cur >= 0.5 ? 1 : 0;
      f = jumpExitFactor;
      snapEps = 0.004;
    } else if (target <= 0.001 || target >= 0.999) {
      // Fast exit damping so outgoing sculptures clear before next chapter's heading enters
      f = exitFactor;
      snapEps = 0.002;
    }

    const next = cur + (target - cur) * f;
    smoothSlotProgress[slot] = Math.abs(target - next) < snapEps ? target : next;
  }
}

type JumpListener = (chapter: number | null) => void;
const jumpListeners = new Set<JumpListener>();

export function setJumpTargetChapter(chapter: number | null) {
  if (scrollStore.jumpTargetChapter !== chapter) {
    scrollStore.jumpTargetChapter = chapter;
    jumpListeners.forEach((listener) => listener(chapter));
  }
}

export function subscribeJumpTargetChapter(listener: JumpListener): () => void {
  jumpListeners.add(listener);
  return () => {
    jumpListeners.delete(listener);
  };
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
