"use client";

import type { CSSProperties, ReactNode } from "react";
import { Glass } from "glisse";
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
      className={`sticky top-0 flex h-screen w-full items-center px-6 pt-16 pb-6 sm:px-12 lg:px-16 ${
        isRight ? "sm:pr-20 lg:pr-24" : ""
      }`}
    >
      <div
        className={`relative mx-auto flex h-full w-full max-w-[1520px] items-center ${
          isRight ? "justify-end" : "justify-start"
        }`}
      >
        <div
          className={`${stageClassName} flex w-full max-w-[46rem] flex-col items-start text-left lg:w-[51%] ${
            isRight
              ? "lg:border-l lg:border-[#F3CE7A]/25 lg:pl-10"
              : "lg:border-r lg:border-[#F3CE7A]/25 lg:pr-10"
          }`}
        >
          <Glass
            variant="clear"
            className="inline-block"
            style={
              {
                borderRadius: 12,
                padding: "5px 14px",
                "--lg-glass-bend": 1.5,
                "--lg-glass-depth": 0.5,
                "--lg-glass-zoom": 1.06,
                "--lg-glass-dispersion": 0.45,
                "--lg-rim-shine": 1,
              } as CSSProperties
            }
          >
            <p className="font-serif text-xs sm:text-sm font-medium tracking-[0.03em] text-[#F3CE7A]">
              {label}
            </p>
          </Glass>

          <h2 className="mt-3.5 text-balance font-serif text-[clamp(1.22rem,1.9vw,1.92rem)] font-normal leading-[1.2] tracking-[-0.015em] text-[#FFFFFF]">
            {heading}
          </h2>

          <ol className="mt-4 w-full divide-y divide-[#F3CE7A]/25 border-y border-[#F3CE7A]/25">
            {techniques.map((tech) => (
              <li key={tech.number} className="py-3 sm:py-3.5">
                <p className="font-serif text-xs sm:text-sm font-medium tracking-[0.02em]">
                  <span className="text-[#FF8A38]">Technique {tech.number}</span>
                  <span className="mx-2 text-[#F3CE7A]/50" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#F3CE7A]">{tech.name}</span>
                </p>

                <blockquote className="mt-1 text-pretty font-serif text-[clamp(0.98rem,1.32vw,1.32rem)] font-normal leading-[1.32] text-[#FFFFFF]">
                  {tech.quote}
                </blockquote>

                <p className="mt-1 text-pretty font-serif text-[clamp(0.86rem,1.04vw,1.04rem)] font-normal leading-[1.42] text-[#FAF6EE]/82">
                  {tech.takeaway}
                </p>
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={() => onOpenEvidence?.(evidenceTopic)}
            aria-label={evidenceAriaLabel}
            className="group mt-3.5 flex w-full cursor-pointer items-baseline justify-between gap-3 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
          >
            <span className="text-pretty font-serif text-[clamp(0.88rem,1.08vw,1.08rem)] font-normal italic leading-[1.42] text-[#F3CE7A] group-hover:text-[#FF8A38] transition-colors">
              {compareLine}
            </span>
            <span
              className="shrink-0 text-xs text-[#FF8A38]/75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF8A38]"
              aria-hidden="true"
            >
              ↗
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
