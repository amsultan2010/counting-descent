"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Glass, Menu, Toolbar, type MenuEntry } from "glisse";
import { CHAPTERS } from "@/data/content";
import { scrollStore, subscribeActiveChapter } from "@/lib/scrollStore";

interface TopGlassToolbarProps {
  evidenceOpen: boolean;
  onToggleEvidenceKey: () => void;
  onSelectChapter: (id: string) => void;
}

function ChevronUpIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 10l4-4 4 4" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

function ChaptersIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 4.5h10M3 8h10M3 11.5h7" />
    </svg>
  );
}

export default function TopGlassToolbar({
  evidenceOpen,
  onToggleEvidenceKey,
  onSelectChapter,
}: TopGlassToolbarProps) {
  const [active, setActive] = useState<number>(scrollStore.activeChapter);

  useEffect(() => {
    return subscribeActiveChapter((chapter) => setActive(chapter));
  }, []);

  const currentIdx = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.index === active)
  );
  const currentChapter = CHAPTERS[currentIdx] ?? CHAPTERS[0];
  const prevChapter = currentIdx > 0 ? CHAPTERS[currentIdx - 1] : null;
  const nextChapter =
    currentIdx < CHAPTERS.length - 1 ? CHAPTERS[currentIdx + 1] : null;

  const chapterMenuItems: MenuEntry[] = useMemo(
    () =>
      CHAPTERS.map((chapter) => {
        const isCurrent = chapter.index === active;
        return {
          label: (
            <span className="flex items-center justify-between gap-4 font-serif">
              <span>
                <span
                  className={
                    isCurrent
                      ? "mr-2 text-[#FF8A38] font-medium"
                      : "mr-2 text-[#F3CE7A]/80"
                  }
                >
                  {chapter.roman}
                </span>
                <span className={isCurrent ? "text-[#FFFFFF] font-medium" : ""}>
                  {chapter.label}
                </span>
              </span>
            </span>
          ),
          onSelect: () => onSelectChapter(chapter.id),
        };
      }),
    [active, onSelectChapter]
  );

  return (
    <>
      {/* Luminous warm-crystal live-chapter pill in top-left */}
      <div className="no-print fixed left-5 top-5 z-40 hidden sm:block sm:left-8 sm:top-6">
        <Glass
          variant="clear"
          interactive
          role="button"
          tabIndex={0}
          aria-label={
            nextChapter
              ? `Chapter ${currentChapter.roman}: ${currentChapter.label}. Advance to ${nextChapter.roman}`
              : `Chapter ${currentChapter.roman}: ${currentChapter.label}. Return to Chapter I`
          }
          onClick={() => onSelectChapter((nextChapter ?? CHAPTERS[0]).id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelectChapter((nextChapter ?? CHAPTERS[0]).id);
            }
          }}
          className="cursor-pointer select-none"
          style={
            {
              borderRadius: 999,
              padding: "7px 16px",
              "--lg-glass-bend": 1.55,
              "--lg-glass-depth": 0.6,
              "--lg-glass-zoom": 1.08,
              "--lg-glass-dispersion": 0.45,
              "--lg-rim-shine": 1,
            } as CSSProperties
          }
        >
          <span className="flex items-center gap-2.5 font-serif text-sm tracking-[0.03em]">
            <span className="font-medium text-[#FF8A38]">{currentChapter.roman}</span>
            <span className="h-3 w-[1px] bg-[#FAF6EE]/30" aria-hidden="true" />
            <span className="text-[#FAF6EE]">{currentChapter.label}</span>
          </span>
        </Glass>
      </div>

      <div className="no-print fixed right-5 top-5 z-40 sm:right-8 sm:top-6">
        <Toolbar
          aria-label="Presentation controls"
          style={{ "--lg-glass-dispersion": 0.4 } as CSSProperties}
          items={[
            [
              {
                label: prevChapter
                  ? `Previous: ${prevChapter.roman} · ${prevChapter.label}`
                  : "Previous chapter",
                icon: <ChevronUpIcon />,
                disabled: !prevChapter,
                onSelect: () => prevChapter && onSelectChapter(prevChapter.id),
              },
              {
                label: nextChapter
                  ? `Next: ${nextChapter.roman} · ${nextChapter.label}`
                  : "Next chapter",
                icon: <ChevronDownIcon />,
                disabled: !nextChapter,
                onSelect: () => nextChapter && onSelectChapter(nextChapter.id),
              },
            ],
            <Menu
              key="chapters-menu"
              aria-label="Chapters"
              align="end"
              icon={<ChaptersIcon />}
              items={chapterMenuItems}
            />,
            [
              {
                label: "Evidence Key",
                pressed: evidenceOpen,
                onSelect: onToggleEvidenceKey,
              },
            ],
          ]}
        />
      </div>
    </>
  );
}
