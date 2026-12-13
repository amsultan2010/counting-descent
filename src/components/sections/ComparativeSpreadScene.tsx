"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { ComparativeSpreadData, EvidenceTopicId, TechniqueItem } from "@/data/content";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ComparativeSpreadSceneProps {
  spread: ComparativeSpreadData;
  onOpenEvidence: (topic: EvidenceTopicId) => void;
}

function TechniqueColumn({
  poemTitle,
  pageLabel,
  items,
  side,
}: {
  poemTitle: string;
  pageLabel: string;
  items: [TechniqueItem, TechniqueItem, TechniqueItem];
  side: "left" | "right";
}) {
  return (
    <div
      className={`stage-scrim-column flex flex-col justify-between px-5 py-4 sm:px-7 lg:py-4 ${
        side === "left" ? "lg:pr-7" : "lg:pl-7"
      }`}
    >
      <div className="mb-2.5 flex items-baseline justify-between border-b border-[rgba(212,175,55,0.28)] pb-2">
        <h3 className="font-serif text-lg xl:text-xl italic text-[#F3CE7A]">
          &ldquo;{poemTitle}&rdquo;{" "}
          <span className="not-italic font-sans text-xs font-medium tracking-[0.06em] text-[#FAF6EE]/70">
            ({pageLabel})
          </span>
        </h3>
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E6BE67]/85">
          3 Techniques
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between divide-y divide-[rgba(212,175,55,0.28)]">
        {items.map((item) => (
          <div key={item.number} className="py-2.5 first:pt-1 last:pb-1">
            <p className="font-sans text-[11px] xl:text-[12px] font-bold uppercase tracking-[0.11em] text-[#E6BE67]">
              {item.number}. {item.name}
            </p>
            <p className="mt-1 font-serif text-[15px] xl:text-[16.5px] italic leading-[1.35] text-[#FFFFFF]">
              {item.quote}
            </p>
            <p className="mt-1 font-sans text-[13px] xl:text-[14px] font-normal leading-[1.44] text-[#FAF6EE]/88">
              {item.effect}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ComparativeSpreadScene({
  spread,
  onOpenEvidence,
}: ComparativeSpreadSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          scrollStore[spread.scrollKey] = self.progress;
          if (self.isActive) {
            setActiveChapter(spread.chapterIndex);
          }
        },
        onLeave: () => {
          scrollStore[spread.scrollKey] = 1;
        },
        onLeaveBack: () => {
          scrollStore[spread.scrollKey] = 0;
        },
      });
    },
    { scope: sectionRef, dependencies: [spread.chapterIndex, spread.scrollKey] }
  );

  return (
    <section
      id={spread.id}
      ref={sectionRef}
      className="relative z-10 min-h-[220vh]"
      aria-label={`Chapter ${spread.roman}: ${spread.title}`}
    >
      <div className="sticky top-0 flex min-h-screen w-full items-center px-5 pt-16 pb-6 sm:px-10 lg:h-screen lg:px-14 lg:pt-[70px] lg:pb-6">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col border-y border-[rgba(212,175,55,0.28)]">
          {/* Top Header Strip */}
          <header className="stage-scrim-editorial border-b border-[rgba(212,175,55,0.28)] px-5 py-4 sm:px-7 lg:py-4">
            <p className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#E6BE67]">
              Chapter {spread.roman} &middot; {spread.eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.45rem,2.4vw,2.25rem)] font-semibold leading-[1.14] tracking-[-0.015em] text-[#FFFFFF]">
              {spread.title}
            </h2>
            <p className="mt-1.5 max-w-5xl font-sans text-[13.5px] xl:text-[14.5px] font-normal leading-[1.45] text-[#FAF6EE]/90">
              {spread.topicSentence}
            </p>
          </header>

          {/* Main Two-Column 50/50 Grid with Thin Gold Center Divider */}
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-[rgba(212,175,55,0.28)]">
            <TechniqueColumn
              poemTitle="a lineage"
              pageLabel="p. 24"
              items={spread.lineageTechniques}
              side="left"
            />
            <div className="border-t border-[rgba(212,175,55,0.28)] lg:border-t-0">
              <TechniqueColumn
                poemTitle="Passed Down"
                pageLabel="p. 36"
                items={spread.passedDownTechniques}
                side="right"
              />
            </div>
          </div>

          {/* Bottom Comparative Synthesis Bar */}
          <footer className="stage-scrim-editorial flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(212,175,55,0.28)] px-5 py-3 sm:px-7">
            <p className="max-w-4xl font-sans text-[13px] xl:text-[14px] leading-[1.4] text-[#FAF6EE]/92">
              <span className="mr-2 font-semibold uppercase tracking-[0.1em] text-[#E6BE67]">
                Comparative Takeaway:
              </span>
              {spread.takeaway}
            </p>
            <button
              type="button"
              onClick={() => onOpenEvidence(spread.evidenceTopic)}
              className="shrink-0 cursor-pointer border border-[rgba(212,175,55,0.4)] px-3.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F3CE7A] transition-colors hover:border-[#F3CE7A] hover:bg-[#D4AF37]/15 hover:text-[#FFFFFF] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
            >
              Open Full Paragraph in Evidence Key &#8599;
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
}
