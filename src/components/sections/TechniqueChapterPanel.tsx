"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { EvidenceTopicId } from "@/data/content";
import { setActiveSculpture, type SculptureSlot } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface TechniqueItem {
  number: number;
  name: string;
  quote: ReactNode;
  takeaway: string;
  sculpture: SculptureSlot;
  beatPhase?: number;
}

interface TechniqueChapterPanelProps {
  side: "left" | "right";
  stageClassName: string;
  label: string;
  heading: string;
  openerSculpture: SculptureSlot;
  openerPhase?: number;
  techniques: [TechniqueItem, TechniqueItem, TechniqueItem];
  compareLine: string;
  compareSculpture: SculptureSlot;
  comparePhase?: number;
  evidenceTopic: EvidenceTopicId;
  evidenceAriaLabel: string;
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function TechniqueChapterPanel({
  side,
  stageClassName,
  label,
  heading,
  openerSculpture,
  openerPhase = 0.1,
  techniques,
  compareLine,
  compareSculpture,
  comparePhase = 1.0,
  evidenceTopic,
  evidenceAriaLabel,
  onOpenEvidence,
}: TechniqueChapterPanelProps) {
  const isRight = side === "right";
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = panelRef.current;
      if (!root) return;

      const slides = root.querySelectorAll<HTMLElement>("[data-sculpture]");
      slides.forEach((el) => {
        const slot = (el.dataset.sculpture ?? "none") as SculptureSlot;
        const phase = Number(el.dataset.phase ?? "0");
        ScrollTrigger.create({
          trigger: el,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => setActiveSculpture(slot, phase),
          onEnterBack: () => setActiveSculpture(slot, phase),
        });
      });
    },
    { scope: panelRef }
  );

  return (
    <div
      ref={panelRef}
      className={`w-full px-6 py-[14vh] sm:px-12 lg:px-16 ${
        isRight ? "sm:pr-20 lg:pr-24" : ""
      }`}
    >
      <div
        className={`relative mx-auto flex w-full max-w-[1520px] ${
          isRight ? "justify-end" : "justify-start"
        }`}
      >
        <div
          className={`${stageClassName} flex w-full max-w-[43rem] flex-col items-start text-left lg:w-[46%] ${
            isRight
              ? "lg:border-l lg:border-[#F3CE7A]/20 lg:pl-12"
              : "lg:border-r lg:border-[#F3CE7A]/20 lg:pr-12"
          }`}
        >
          {/* Slide 1: Dedicated full-screen chapter opener */}
          <header
            data-sculpture={openerSculpture}
            data-phase={openerPhase}
            className="flex min-h-screen w-full flex-col justify-center py-20"
          >
            <p className="font-serif text-base sm:text-lg font-medium tracking-[0.02em] text-[#F3CE7A]">
              {label}
            </p>
            <div className="mt-5 h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />
            <h2 className="mt-8 text-balance font-serif text-[clamp(2.3rem,3.6vw,3.9rem)] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
              {heading}
            </h2>
          </header>

          {/* Slides 2, 3, 4: Each technique occupies its own full 100vh slideshow frame */}
          <ol className="w-full divide-y divide-[#F3CE7A]/20 border-y border-[#F3CE7A]/20">
            {techniques.map((tech) => (
              <li
                key={tech.number}
                data-sculpture={tech.sculpture}
                data-phase={tech.beatPhase ?? 0.5}
                className="flex min-h-screen flex-col justify-center py-24"
              >
                <p className="font-serif text-base sm:text-lg font-medium tracking-[0.02em]">
                  <span className="text-[#FF8A38]">Technique {tech.number}</span>
                  <span className="mx-2.5 text-[#F3CE7A]/50" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#F3CE7A]">{tech.name}</span>
                </p>

                <blockquote className="mt-8 text-pretty font-serif text-[clamp(1.9rem,2.8vw,3.05rem)] font-normal leading-[1.18] tracking-[-0.015em] text-[#FFFFFF]">
                  {tech.quote}
                </blockquote>

                <div className="mt-8 h-[1px] w-14 bg-[#F3CE7A]/45" aria-hidden="true" />

                <p className="mt-8 max-w-[38rem] text-pretty font-serif text-[clamp(1.25rem,1.6vw,1.72rem)] font-normal leading-[1.58] text-[#FAF6EE]/92">
                  {tech.takeaway}
                </p>
              </li>
            ))}
          </ol>

          {/* Slide 5: Dedicated closing comparative takeaway slide */}
          <div
            data-sculpture={compareSculpture}
            data-phase={comparePhase}
            className="flex min-h-[90vh] w-full flex-col justify-center py-20"
          >
            <button
              type="button"
              onClick={() => onOpenEvidence?.(evidenceTopic)}
              aria-label={evidenceAriaLabel}
              className="group flex w-full cursor-pointer items-baseline justify-between gap-5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
            >
              <span className="text-pretty font-serif text-[clamp(1.42rem,1.88vw,2.05rem)] font-normal leading-[1.45] text-[#F3CE7A] transition-colors group-hover:text-[#FF8A38]">
                {compareLine}
              </span>
              <span
                className="shrink-0 text-lg text-[#FF8A38]/80 transition-colors group-hover:text-[#FF8A38]"
                aria-hidden="true"
              >
                ↗
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
