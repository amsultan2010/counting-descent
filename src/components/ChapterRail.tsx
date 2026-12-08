"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Glass } from "glisse";
import { CHAPTERS, type ChapterMeta } from "@/data/content";
import { scrollStore, subscribeActiveChapter } from "@/lib/scrollStore";

interface ChapterRailProps {
  onSelectChapter: (id: string) => void;
}

export default function ChapterRail({ onSelectChapter }: ChapterRailProps) {
  const [active, setActive] = useState<number>(scrollStore.activeChapter);
  const [hovered, setHovered] = useState<{ chapter: ChapterMeta; idx: number } | null>(null);

  useEffect(() => {
    return subscribeActiveChapter((chapter) => setActive(chapter));
  }, []);

  return (
    <nav
      aria-label="Presentation chapters"
      className="no-print fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 sm:flex items-center sm:right-7"
      onMouseLeave={() => setHovered(null)}
    >
      {/* Single sibling Glass tooltip pill (avoids nesting Glass inside Glass and avoids 10 idle glass filters) */}
      {hovered && (
        <div
          className="pointer-events-none absolute right-full mr-3 transition-transform duration-150 ease-out"
          style={{
            top: `${10 + hovered.idx * 34 + 15}px`,
            transform: "translateY(-50%)",
          }}
        >
          <Glass
            variant="clear"
            style={
              {
                borderRadius: 12,
                padding: "5px 14px",
                whiteSpace: "nowrap",
                "--lg-glass-bend": 1.5,
                "--lg-glass-zoom": 1.06,
                "--lg-glass-dispersion": 0.45,
                "--lg-rim-shine": 1,
              } as CSSProperties
            }
          >
            <span className="font-serif text-xs font-medium tracking-[0.04em] text-[#F3CE7A]">
              {hovered.chapter.roman} · {hovered.chapter.label}
            </span>
          </Glass>
        </div>
      )}

      <Glass
        variant="clear"
        style={
          {
            borderRadius: 14,
            padding: "8px 6px",
            "--lg-glass-bend": 1.55,
            "--lg-glass-depth": 0.65,
            "--lg-glass-zoom": 1.1,
            "--lg-glass-dispersion": 0.45,
            "--lg-rim-shine": 1,
          } as CSSProperties
        }
      >
        <div className="flex flex-col items-center gap-1">
          {CHAPTERS.map((chapter, idx) => {
            const isCurrent = active === chapter.index;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  setHovered(null);
                  onSelectChapter(chapter.id);
                }}
                onMouseEnter={() => setHovered({ chapter, idx })}
                onFocus={() => setHovered({ chapter, idx })}
                onBlur={() => setHovered((cur) => (cur?.idx === idx ? null : cur))}
                aria-label={`Jump to Chapter ${chapter.roman}: ${chapter.label}`}
                aria-current={isCurrent ? "location" : undefined}
                className={`relative flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[9px] font-serif text-xs tracking-[0.06em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A] ${
                  isCurrent
                    ? "bg-[#FF8A38]/20 text-[#FF8A38] font-medium"
                    : "text-[#FAF6EE]/65 font-normal hover:bg-white/10 hover:text-[#F3CE7A]"
                }`}
              >
                {chapter.roman}
              </button>
            );
          })}
        </div>
      </Glass>
    </nav>
  );
}
