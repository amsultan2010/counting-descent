"use client";

import type { ReactNode } from "react";
import type { EvidenceTopicId } from "@/data/content";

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
  evidenceTopic: EvidenceTopicId;
  evidenceAriaLabel: string;
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function TechniqueChapterPanel({
  side,
  stageClassName,
  label,
  heading,
  techniques,
  compareLine,
  evidenceTopic,
  evidenceAriaLabel,
  onOpenEvidence,
}: TechniqueChapterPanelProps) {
  const isRight = side === "right";

  return (
    <div
      className={`w-full px-6 pt-[20vh] pb-[22vh] sm:px-12 lg:px-16 ${
        isRight ? "sm:pr-20 lg:pr-24" : ""
      }`}
    >
      <div
        className={`relative mx-auto flex w-full max-w-[1520px] ${
          isRight ? "justify-end" : "justify-start"
        }`}
      >
        <div
          className={`${stageClassName} flex w-full max-w-[44rem] flex-col items-start text-left lg:w-[48%] ${
            isRight
              ? "lg:border-l lg:border-[#F3CE7A]/25 lg:pl-12"
              : "lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12"
          }`}
        >
          {/* Beat 1: Unboxed editorial chapter opener with generous breathing room */}
          <header className="w-full pb-20 sm:pb-28 lg:pb-32">
            <p className="font-serif text-base sm:text-lg font-medium tracking-[0.02em] text-[#F3CE7A]">
              {label}
            </p>
            <div className="mt-4 h-[1px] w-14 bg-[#FF8A38]" aria-hidden="true" />
            <h2 className="mt-7 text-balance font-serif text-[clamp(2.1rem,3.3vw,3.5rem)] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
              {heading}
            </h2>
          </header>

          {/* Beats 2, 3, 4: Three spacious gallery techniques separated by thin gold hairlines */}
          <ol className="w-full divide-y divide-[#F3CE7A]/25 border-y border-[#F3CE7A]/25">
            {techniques.map((tech) => (
              <li key={tech.number} className="py-16 sm:py-20 lg:py-24">
                <p className="font-serif text-base sm:text-lg font-medium tracking-[0.02em]">
                  <span className="text-[#FF8A38]">Technique {tech.number}</span>
                  <span className="mx-2.5 text-[#F3CE7A]/50" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#F3CE7A]">{tech.name}</span>
                </p>

                <blockquote className="mt-5 text-pretty font-serif text-[clamp(1.65rem,2.45vw,2.65rem)] font-normal leading-[1.2] tracking-[-0.015em] text-[#FFFFFF]">
                  {tech.quote}
                </blockquote>

                <p className="mt-5 max-w-[38rem] text-pretty font-serif text-[clamp(1.18rem,1.45vw,1.52rem)] font-normal leading-[1.58] text-[#FAF6EE]/92">
                  {tech.takeaway}
                </p>
              </li>
            ))}
          </ol>

          {/* Beat 5: Spacious comparative takeaway linking directly to the Evidence Key */}
          <div className="w-full pt-16 sm:pt-20">
            <button
              type="button"
              onClick={() => onOpenEvidence?.(evidenceTopic)}
              aria-label={evidenceAriaLabel}
              className="group flex w-full cursor-pointer items-baseline justify-between gap-4 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
            >
              <span className="text-pretty font-serif text-[clamp(1.22rem,1.55vw,1.65rem)] font-normal leading-[1.48] text-[#F3CE7A] transition-colors group-hover:text-[#FF8A38]">
                {compareLine}
              </span>
              <span
                className="shrink-0 text-base text-[#FF8A38]/80 transition-colors group-hover:text-[#FF8A38]"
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
