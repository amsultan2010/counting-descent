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
      className={`w-full px-6 py-[12vh] sm:px-12 lg:px-16 ${
        isRight ? "sm:pr-20 lg:pr-24" : ""
      }`}
    >
      <div
        className={`relative mx-auto flex w-full max-w-[1520px] ${
          isRight ? "justify-end" : "justify-start"
        }`}
      >
        <div
          className={`${stageClassName} flex w-full max-w-[44rem] flex-col items-start text-left lg:w-[47%] ${
            isRight
              ? "lg:border-l lg:border-[#F3CE7A]/22 lg:pl-12"
              : "lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12"
          }`}
        >
          {/* Beat 1: Dedicated full-viewport chapter opener sanctuary */}
          <header className="flex min-h-[90vh] w-full flex-col justify-center py-16">
            <p className="font-serif text-base sm:text-lg font-medium tracking-[0.02em] text-[#F3CE7A]">
              {label}
            </p>
            <div className="mt-5 h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />
            <h2 className="mt-8 text-balance font-serif text-[clamp(2.25rem,3.6vw,3.85rem)] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
              {heading}
            </h2>
          </header>

          {/* Beats 2, 3, 4: Each technique occupies its own full-viewport gallery beat */}
          <ol className="w-full divide-y divide-[#F3CE7A]/22 border-y border-[#F3CE7A]/22">
            {techniques.map((tech) => (
              <li
                key={tech.number}
                className="flex min-h-[88vh] flex-col justify-center py-20"
              >
                <p className="font-serif text-base sm:text-lg font-medium tracking-[0.02em]">
                  <span className="text-[#FF8A38]">Technique {tech.number}</span>
                  <span className="mx-2.5 text-[#F3CE7A]/50" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#F3CE7A]">{tech.name}</span>
                </p>

                <blockquote className="mt-7 text-pretty font-serif text-[clamp(1.85rem,2.75vw,2.95rem)] font-normal leading-[1.18] tracking-[-0.015em] text-[#FFFFFF]">
                  {tech.quote}
                </blockquote>

                <div className="mt-8 h-[1px] w-14 bg-[#F3CE7A]/45" aria-hidden="true" />

                <p className="mt-7 max-w-[38rem] text-pretty font-serif text-[clamp(1.24rem,1.58vw,1.68rem)] font-normal leading-[1.58] text-[#FAF6EE]/92">
                  {tech.takeaway}
                </p>
              </li>
            ))}
          </ol>

          {/* Beat 5: Dedicated closing comparative takeaway beat */}
          <div className="flex min-h-[78vh] w-full flex-col justify-center py-16">
            <button
              type="button"
              onClick={() => onOpenEvidence?.(evidenceTopic)}
              aria-label={evidenceAriaLabel}
              className="group flex w-full cursor-pointer items-baseline justify-between gap-5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
            >
              <span className="text-pretty font-serif text-[clamp(1.38rem,1.82vw,1.95rem)] font-normal leading-[1.45] text-[#F3CE7A] transition-colors group-hover:text-[#FF8A38]">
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
