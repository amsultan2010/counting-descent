export interface ScrollState {
  globalProgress: number;
  scrollVelocity: number;
  s1: number; // Chapter I: Hero Book
  s2: number; // Chapter II: Open Book Spread 1 (Thesis)
  s3: number; // Chapter III: Open Book Spread 2 (Both Poems)
  s4: number; // Chapter IV: Inherited Shame - "a lineage" (Rifle + Silk Threads)
  s5: number; // Chapter V: Inherited Shame - "Passed Down" (Heirloom Locket)
  s6: number; // Chapter VI: Political Betrayal - "a lineage" (Rifle rises vertical)
  s7: number; // Chapter VII: Bodily Colonialism - Vertical Rifle inside DNA Helix
  s8: number; // Chapter VIII: Poetic Form - Agency in "a lineage" (Rifle rests horizontal)
  s9: number; // Chapter IX: Poetic Form - Permanence in "Passed Down" (Upright DNA Helix)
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
