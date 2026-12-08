"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";
import TechniqueChapterPanel from "./TechniqueChapterPanel";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface AllegoryLineageSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function AllegoryLineageScene({ onOpenEvidence }: AllegoryLineageSceneProps) {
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
          scrollStore.s6 = self.progress;
          if (self.isActive) {
            setActiveChapter(6);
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
        ".ch6-carpets",
        { color: "#F3CE7A" },
        { color: "#FF8A38", duration: 0.4, ease: "none" },
        0.18
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-allegory-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-screen"
      aria-label='Chapter VI: Core Idea II in "a lineage"'
    >
      <TechniqueChapterPanel
        side="left"
        stageClassName="ch6-stage"
        label='Core Idea II · "a lineage" (3 Techniques)'
        heading="Systemic racism and colonialism survive across generations, in public institutions and inside the body."
        openerSculpture="ch6-medallion"
        openerPhase={0.1}
        techniques={[
          {
            number: 7,
            name: "Juxtaposition & Political Allegory",
            quote: (
              <>
                &ldquo;fought a war for his country&rdquo; vs.{" "}
                <span className="ch6-carpets font-medium text-[#FF8A38]">
                  &ldquo;cleaned carpets for white folks&rdquo;
                </span>
              </>
            ),
            takeaway:
              "Exposes a country that uses Black soldiers abroad and denies them dignity at home.",
            sculpture: "ch6-medallion",
            beatPhase: 0.75,
          },
          {
            number: 8,
            name: "Generational Parallelism",
            quote: (
              <>
                &ldquo;seeing no one who looked like him&rdquo; echoed by &ldquo;don&apos;t see
                anyone who looks like me&rdquo;
              </>
            ),
            takeaway:
              "Proves his grandfather's racial isolation never faded; it repeats in the speaker's own life.",
            sculpture: "ch6-colonnade",
            beatPhase: 0.35,
          },
          {
            number: 9,
            name: "Present-Tense Double Meaning",
            quote: <>&ldquo;most days i am still told i am picking up after white folks&rdquo;</>,
            takeaway:
              "Shifts from literal carpet cleaning to ongoing social labor expected today.",
            sculpture: "ch6-colonnade",
            beatPhase: 1.0,
          },
        ]}
        compareLine="Compare with 'Passed Down': public betrayal and labor hierarchies vs. colonial history written onto skin."
        compareSculpture="ch6-colonnade"
        comparePhase={1.0}
        evidenceTopic="allegory"
        evidenceAriaLabel="Open Evidence Key: Core Idea 2, Systemic Racism and Colonialism in Society vs. Biology"
        onOpenEvidence={onOpenEvidence}
      />
    </section>
  );
}
