"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { EvidenceTopicId } from "@/data/content";
import { setSlotProgress, type ActiveSculptureSlot } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface TechniqueItem {
  number: number;
  name: string;
  quote: ReactNode;
  takeaway: string;
}

interface TechniqueChapterPanelProps {
  side: "left" | "right";
  stageClassName: string;
  label: string;
  heading: string;
  techniques: [TechniqueItem, TechniqueItem, TechniqueItem];
  compareLine: string;
  groupASlot: ActiveSculptureSlot;
  groupBSlot: ActiveSculptureSlot;
  /** Number of techniques inside Group A alongside the chapter opener (default 1; Chapter VIII uses 2). */
  groupATechniqueCount?: 1 | 2;
  evidenceTopic: EvidenceTopicId;
  evidenceAriaLabel: string;
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

// Three distinct editorial compositions so consecutive slides have deliberate museum variety (zero monotonous template repetition)
function TechniqueSlide({
  tech,
  variant,
  isRight,
}: {
  tech: TechniqueItem;
  variant: 0 | 1 | 2;
  isRight: boolean;
}) {
  const accentBar = isRight ? "border-[#F3CE7A]" : "border-[#FF8A38]";

  if (variant === 0) {
    // Composition A: Editorial opening callout with vertical quotation rule
    return (
      <li className="flex min-h-screen flex-col justify-center py-24">
        <p className="font-serif text-base sm:text-lg font-medium tracking-[0.02em]">
          <span className="text-[#FF8A38]">Technique {tech.number}</span>
          <span className="mx-2.5 text-[#F3CE7A]/45" aria-hidden="true">
            ·
          </span>
          <span className="text-[#F3CE7A]">{tech.name}</span>
        </p>

        <blockquote
          className={`mt-8 border-l-2 ${accentBar} pl-6 sm:pl-8 text-pretty font-serif text-[clamp(1.85rem,2.7vw,2.95rem)] font-normal leading-[1.18] tracking-[-0.015em] text-[#FFFFFF]`}
        >
          {tech.quote}
        </blockquote>

        <p className="mt-9 max-w-[35rem] text-pretty font-serif text-[clamp(1.22rem,1.52vw,1.64rem)] font-normal leading-[1.6] text-[#FAF6EE]/90">
          {tech.takeaway}
        </p>
      </li>
    );
  }

  if (variant === 1) {
    // Composition B: Monumental full-width pull-quote over asymmetric two-column label & takeaway footer
    return (
      <li className="flex min-h-screen flex-col justify-center py-24">
        <blockquote className="text-pretty font-serif text-[clamp(2.05rem,3.05vw,3.3rem)] font-normal leading-[1.14] tracking-[-0.02em] text-[#FFFFFF]">
          {tech.quote}
        </blockquote>

        <div
          className="mt-10 h-[1px] w-full bg-[#F3CE7A]/25"
          aria-hidden="true"
        />

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-[12rem_1fr] sm:gap-8">
          <div className="font-serif text-base font-medium leading-snug">
            <span className="block text-[#FF8A38]">Technique {tech.number}</span>
            <span className="mt-1 block text-[#F3CE7A]">{tech.name}</span>
          </div>
          <p className="text-pretty font-serif text-[clamp(1.2rem,1.48vw,1.6rem)] font-normal leading-[1.58] text-[#FAF6EE]/92">
            {tech.takeaway}
          </p>
        </div>
      </li>
    );
  }

  // Composition C: Quiet top-right folio header, crisp quote, and indented gallery commentary
  return (
    <li className="flex min-h-screen flex-col justify-center py-24">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#F3CE7A]/22 pb-4">
        <span className="font-serif text-base sm:text-lg font-medium text-[#F3CE7A]">
          {tech.name}
        </span>
        <span className="font-serif text-sm sm:text-base font-medium text-[#FF8A38]">
          Technique {tech.number}
        </span>
      </div>

      <blockquote className="mt-9 text-pretty font-serif text-[clamp(1.85rem,2.7vw,2.95rem)] font-normal leading-[1.2] tracking-[-0.015em] text-[#FFFFFF]">
        {tech.quote}
      </blockquote>

      <div className="mt-9 flex items-start gap-5 sm:pl-10">
        <span
          className="mt-3.5 block h-[1px] w-10 shrink-0 bg-[#FF8A38]/80"
          aria-hidden="true"
        />
        <p className="text-pretty font-serif text-[clamp(1.22rem,1.52vw,1.64rem)] font-normal leading-[1.58] text-[#FAF6EE]/92">
          {tech.takeaway}
        </p>
      </div>
    </li>
  );
}

export default function TechniqueChapterPanel({
  side,
  stageClassName,
  label,
  heading,
  techniques,
  compareLine,
  groupASlot,
  groupBSlot,
  groupATechniqueCount = 1,
  evidenceTopic,
  evidenceAriaLabel,
  onOpenEvidence,
}: TechniqueChapterPanelProps) {
  const isRight = side === "right";
  const panelRef = useRef<HTMLDivElement>(null);
  const groupARef = useRef<HTMLDivElement>(null);
  const groupBRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (groupARef.current) {
        ScrollTrigger.create({
          trigger: groupARef.current,
          start: "top 50%",
          end: "bottom 50%",
          onUpdate: (self) => setSlotProgress(groupASlot, self.progress),
          onLeave: () => setSlotProgress(groupASlot, 1),
          onLeaveBack: () => setSlotProgress(groupASlot, 0),
        });
      }

      if (groupBRef.current) {
        ScrollTrigger.create({
          trigger: groupBRef.current,
          start: "top 50%",
          end: "bottom 72%",
          onUpdate: (self) => setSlotProgress(groupBSlot, self.progress),
          onLeave: () => setSlotProgress(groupBSlot, 1),
          onLeaveBack: () => setSlotProgress(groupBSlot, 0),
        });
      }
    },
    { scope: panelRef, dependencies: [groupASlot, groupBSlot] }
  );

  const groupATechniques = techniques.slice(0, groupATechniqueCount);
  const groupBTechniques = techniques.slice(groupATechniqueCount);

  return (
    <div
      ref={panelRef}
      className={`relative w-full px-6 py-[14vh] sm:px-12 lg:px-16 ${
        isRight ? "sm:pr-20 lg:pr-24" : ""
      }`}
    >
      {/* Feathered obsidian readability veil behind the active text side (invisible over #050505, keeps copy crisp) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-full lg:w-[56%] ${
          isRight
            ? "right-0 bg-gradient-to-l from-[#050505]/82 via-[#050505]/62 to-transparent"
            : "left-0 bg-gradient-to-r from-[#050505]/82 via-[#050505]/62 to-transparent"
        }`}
      />
      <div
        className={`relative mx-auto flex w-full max-w-[1520px] ${
          isRight ? "justify-end" : "justify-start"
        }`}
      >
        <div
          className={`${stageClassName} text-scrim flex w-full max-w-[43rem] flex-col items-start text-left lg:w-[46%] ${
            isRight
              ? "lg:border-l lg:border-[#F3CE7A]/20 lg:pl-12"
              : "lg:border-r lg:border-[#F3CE7A]/20 lg:pr-12"
          }`}
        >
          {/* Contiguous DOM Scrub Zone A (100% scroll-scrubbed to Group A sculpture) */}
          <div ref={groupARef} className="w-full">
            <header className="flex min-h-screen w-full flex-col justify-center py-20">
              <p className="font-serif text-base sm:text-lg font-medium tracking-[0.02em] text-[#F3CE7A]">
                {label}
              </p>
              <div
                className={`mt-5 h-[1px] w-full ${
                  isRight ? "bg-[#F3CE7A]/35" : "bg-[#FF8A38]/45"
                }`}
                aria-hidden="true"
              />
              <h2 className="mt-9 text-balance font-serif text-[clamp(2.4rem,3.8vw,4.15rem)] font-normal leading-[1.1] tracking-[-0.022em] text-[#FFFFFF]">
                {heading}
              </h2>
            </header>

            <ol className="w-full divide-y divide-[#F3CE7A]/18 border-t border-[#F3CE7A]/18">
              {groupATechniques.map((tech, idx) => (
                <TechniqueSlide
                  key={tech.number}
                  tech={tech}
                  variant={(idx % 3) as 0 | 1 | 2}
                  isRight={isRight}
                />
              ))}
            </ol>
          </div>

          {/* Contiguous DOM Scrub Zone B (exact non-overlapping seam at top 50% -> bottom 50%) */}
          <div ref={groupBRef} className="w-full">
            <ol className="w-full divide-y divide-[#F3CE7A]/18 border-t border-[#F3CE7A]/18">
              {groupBTechniques.map((tech, idx) => (
                <TechniqueSlide
                  key={tech.number}
                  tech={tech}
                  variant={((idx + groupATechniqueCount) % 3) as 0 | 1 | 2}
                  isRight={isRight}
                />
              ))}
            </ol>

            {/* Closing comparative synthesis framed cleanly between twin gold hairlines */}
            <div className="flex min-h-[90vh] w-full flex-col justify-center py-20">
              <button
                type="button"
                onClick={() => onOpenEvidence?.(evidenceTopic)}
                aria-label={evidenceAriaLabel}
                className="group w-full cursor-pointer border-y border-[#F3CE7A]/35 py-11 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
              >
                <span className="block font-serif text-sm sm:text-base font-medium tracking-[0.03em] text-[#FF8A38]">
                  Comparative Synthesis
                </span>
                <span className="mt-4 block text-pretty font-serif text-[clamp(1.48rem,1.98vw,2.18rem)] font-normal leading-[1.42] text-[#F3CE7A] transition-colors group-hover:text-[#FFFFFF]">
                  {compareLine}
                </span>
                <span className="mt-6 inline-flex items-center gap-2 font-serif text-sm sm:text-base text-[#FAF6EE]/75 transition-colors group-hover:text-[#FF8A38]">
                  <span>Read in Evidence Key</span>
                  <span aria-hidden="true">↗</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
