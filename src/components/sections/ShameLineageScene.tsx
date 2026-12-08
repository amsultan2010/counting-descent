"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";
import TechniqueChapterPanel from "./TechniqueChapterPanel";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DISENTANGLE_CHARS = "disentangle".split("");

interface ShameLineageSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function ShameLineageScene({ onOpenEvidence }: ShameLineageSceneProps) {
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
          scrollStore.s4 = self.progress;
          if (self.isActive) {
            setActiveChapter(4);
          }
        },
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      tl.to(
        ".disentangle-char",
        {
          x: (i: number) => (i - 5) * 1.6,
          y: (i: number) => (i % 2 === 0 ? -3 : 3),
          duration: 0.45,
          ease: "none",
        },
        0.35
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-screen"
      aria-label='Chapter IV: Core Idea I in "a lineage"'
    >
      <TechniqueChapterPanel
        side="left"
        stageClassName="ch4-stage"
        label='Core Idea I · "a lineage" (3 Techniques)'
        heading="Both speakers are caught between loving their family and resenting the history attached to them."
        openerSculpture="ch4-signets"
        openerPhase={0.1}
        techniques={[
          {
            number: 1,
            name: "Chain Repetition of Naming",
            quote: <>&ldquo;named after my father / who was named after his father&rdquo;</>,
            takeaway:
              "Links three generations immediately so his identity begins inside his grandfather's story.",
            sculpture: "ch4-signets",
            beatPhase: 0.65,
          },
          {
            number: 2,
            name: "Repeated Gun Symbolism",
            quote: <>&ldquo;the gun left his hand / but i don&apos;t think it ever left him&rdquo;</>,
            takeaway: "Turns a physical weapon into lasting trauma that stays in the family.",
            sculpture: "ch4-rifle",
            beatPhase: 0.0,
          },
          {
            number: 3,
            name: "Loaded Verb Diction",
            quote: (
              <>
                &ldquo;i am trying to{" "}
                <span className="inline-block font-medium text-[#FF8A38]">
                  {DISENTANGLE_CHARS.map((ch, idx) => (
                    <span key={idx} className="disentangle-char inline-block">
                      {ch}
                    </span>
                  ))}
                </span>{" "}
                my name from my grandfather&apos;s gun&rdquo;
              </>
            ),
            takeaway: "You cannot simply drop a legacy; you have to untangle yourself from it.",
            sculpture: "ch4-rifle",
            beatPhase: 1.0,
          },
        ]}
        compareLine="Compare with 'Passed Down': an external weapon he tries to pull apart vs. an intimate physical trait he cannot refuse."
        compareSculpture="ch4-rifle"
        comparePhase={1.0}
        evidenceTopic="shame"
        evidenceAriaLabel="Open Evidence Key: Core Idea 1, Inherited Shame and Family Identity"
        onOpenEvidence={onOpenEvidence}
      />
    </section>
  );
}
