"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";
import TechniqueChapterPanel from "./TechniqueChapterPanel";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface FormPassedDownSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function FormPassedDownScene({ onOpenEvidence }: FormPassedDownSceneProps) {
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
          scrollStore.s9 = self.progress;
          if (self.isActive) {
            setActiveChapter(9);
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
        ".ch9-darkness",
        { color: "#F3CE7A" },
        { color: "#FF8A38", duration: 0.4, ease: "none" },
        0.18
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-form-passed"
      ref={sectionRef}
      className="relative z-10 min-h-screen"
      aria-label='Chapter IX: Core Idea III in "Passed Down"'
    >
      <TechniqueChapterPanel
        side="right"
        stageClassName="ch9-stage"
        label='Core Idea III · "Passed Down" (3 Techniques)'
        heading="Instead of fighting to put history down, 'Passed Down' uses spilling couplets and time shifts to reach quiet awareness."
        openerSculpture="ch9-helix"
        openerPhase={0.15}
        techniques={[
          {
            number: 16,
            name: "Enjambed Couplets",
            quote: (
              <>
                &ldquo;patches /{" "}
                <span className="ch9-darkness font-medium text-[#FF8A38]">of darkness</span>&rdquo;
                and &ldquo;double-helix / of a body&rdquo;
              </>
            ),
            takeaway:
              "Sentences spill right across stanza breaks, mirroring how history bleeds across generations.",
            sculpture: "ch9-helix",
            beatPhase: 0.85,
          },
          {
            number: 17,
            name: "Time & Tone Shift",
            quote: (
              <>
                &ldquo;Sometimes I forget&rdquo; (present) shifting to &ldquo;When I was
                younger&rdquo; (past)
              </>
            ),
            takeaway: "Creates reflective distance, showing maturity rather than sudden escape.",
            sculpture: "ch9-hourglass",
            beatPhase: 0.55,
          },
          {
            number: 18,
            name: "Casual vs. Formal Diction",
            quote: (
              <>
                &ldquo;Sometimes I forget&rdquo; contrasted with &ldquo;countenance&rdquo; and
                &ldquo;colonialism&rdquo;
              </>
            ),
            takeaway:
              "Shows how massive historical weight lives quietly inside everyday self-reflection.",
            sculpture: "ch9-hourglass",
            beatPhase: 1.0,
          },
        ]}
        compareLine="Core Idea III takeaway: active effort to move history aside vs. quiet acceptance of a body that remembers."
        compareSculpture="ch9-hourglass"
        comparePhase={1.0}
        evidenceTopic="form"
        evidenceAriaLabel="Open Evidence Key: Core Idea 3, Poetic Form and Tone"
        onOpenEvidence={onOpenEvidence}
      />
    </section>
  );
}
