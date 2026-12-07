"use client";

import { useEffect, useState } from "react";
import { CHAPTERS } from "@/data/content";
import { scrollStore, subscribeActiveChapter } from "@/lib/scrollStore";

interface ChapterRailProps {
  onSelectChapter: (id: string) => void;
}

export default function ChapterRail({ onSelectChapter }: ChapterRailProps) {
  const [active, setActive] = useState<number>(scrollStore.activeChapter);

  useEffect(() => {
    return subscribeActiveChapter((chapter) => setActive(chapter));
  }, []);

  return (
    <nav
      aria-label="Presentation chapters"
      className="no-print fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 sm:flex flex-col items-center sm:right-7"
    >
      <div className="relative flex flex-col items-center gap-5 py-2">
        {/* Whisper-quiet 1px vertical gold track */}
        <span
          className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-[1px] -translate-x-1/2 bg-[#D4A853]/20"
          aria-hidden="true"
        />

        {CHAPTERS.map((chapter) => {
          const isCurrent = active === chapter.index;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onSelectChapter(chapter.id)}
              aria-label={`Jump to Chapter ${chapter.roman}: ${chapter.label}`}
              aria-current={isCurrent ? "location" : undefined}
              title={`Chapter ${chapter.roman}: ${chapter.label}`}
              className={`cursor-pointer bg-[#050505] px-1.5 py-0.5 font-serif text-xs tracking-[0.1em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#D4A853] ${
                isCurrent
                  ? "text-[#FF7F2A] font-medium"
                  : "text-[#F4EFE6]/45 hover:text-[#D4A853]"
              }`}
            >
              {chapter.roman}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
