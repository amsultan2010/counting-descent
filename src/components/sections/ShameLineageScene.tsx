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

      tl.fromTo(
        ".ch4-stage",
        { autoAlpha: 0.35, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" },
        0
      );

      tl.to(
        ".disentangle-char",
        {
          x: (i: number) => (i - 5) * 1.4,
          y: (i: number) => (i % 2 === 0 ? -2.5 : 2.5),
          duration: 0.45,
          ease: "none",
        },
        0.25
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label='Chapter IV: Core Idea I in "a lineage"'
    >
      <TechniqueChapterPanel
        side="left"
        stageClassName="ch4-stage"
        label='Core Idea I · "a lineage" (3 Techniques)'
        heading="Both speakers are caught between loving their family and resenting the history attached to them."
        techniques={[
          {
            number: 1,
            name: "Chain Repetition of Naming",
            quote: <>&ldquo;named after my father / who was named after his father&rdquo;</>,
            takeaway:
              "Links three generations immediately so his identity begins inside his grandfather's story.",
          },
          {
            number: 2,
            name: "Repeated Gun Symbolism",
            quote: <>&ldquo;the gun left his hand / but i don&apos;t think it ever left him&rdquo;</>,
            takeaway: "Turns a physical weapon into lasting trauma that stays in the family.",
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
          },
        ]}
        compareLine="Compare with 'Passed Down': an external weapon he tries to pull apart vs. an intimate physical trait he cannot refuse."
        evidenceTopic="shame"
        evidenceAriaLabel="Open Evidence Key: Core Idea 1, Inherited Shame and Family Identity"
        onOpenEvidence={onOpenEvidence}
      />
    </section>
  );
}
