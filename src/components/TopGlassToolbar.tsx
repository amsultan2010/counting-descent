"use client";

import { useEffect, useMemo, useState } from "react";
import { Menu, Toolbar, type MenuEntry } from "glisse";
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
    <div className="no-print fixed right-5 top-5 z-40 sm:right-8 sm:top-6">
      <Toolbar
        aria-label="Presentation controls"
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
  );
}
