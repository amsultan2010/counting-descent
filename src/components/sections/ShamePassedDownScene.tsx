"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";
import TechniqueChapterPanel from "./TechniqueChapterPanel";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ShamePassedDownSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function ShamePassedDownScene({ onOpenEvidence }: ShamePassedDownSceneProps) {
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
          scrollStore.s5 = self.progress;
          if (self.isActive) {
            setActiveChapter(5);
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
        ".heirloom-word",
        { color: "#F3CE7A" },
        { color: "#FF8A38", duration: 0.42, ease: "none" },
        0.18
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-passed"
      ref={sectionRef}
      className="relative z-10 min-h-screen"
      aria-label='Chapter V: Core Idea I in "Passed Down"'
    >
      <TechniqueChapterPanel
        side="right"
        stageClassName="ch5-stage"
        label='Core Idea I · "Passed Down" (3 Techniques)'
        heading="While 'a lineage' frames shame as an outside weapon, 'Passed Down' turns it into an inescapable gift from a parent."
        openerSculpture="ch5-mirror"
        openerPhase={0.1}
        techniques={[
          {
            number: 4,
            name: 'Situational Irony, "heirloom"',
            quote: (
              <>
                &ldquo;ashamed of my mother for the{" "}
                <span className="heirloom-word font-medium text-[#F3CE7A]">heirloom</span> of her
                cheeks&rdquo;
              </>
            ),
            takeaway: "Flips a word meant for pride and value into childhood embarrassment.",
            sculpture: "ch5-mirror",
            beatPhase: 0.7,
          },
          {
            number: 5,
            name: "Confessional Diction",
            quote: (
              <>
                &ldquo;I&apos;m not always proud of my skin&rdquo; / &ldquo;When I was younger I
                was ashamed&rdquo;
              </>
            ),
            takeaway: "Blunt, honest wording exposes how deeply that shame sat inside him.",
            sculpture: "ch5-locket",
            beatPhase: 0.75,
          },
          {
            number: 6,
            name: "Wistful Indirect Question",
            quote: <>&ldquo;always wondering why she couldn&apos;t just keep them to herself&rdquo;</>,
            takeaway:
              "Captures a child's quiet wish that an inherited trait could be handed back.",
            sculpture: "ch5-locket",
            beatPhase: 1.0,
          },
        ]}
        compareLine="Core Idea I takeaway: external violence knotted into a name vs. inherited skin that cannot be returned."
        compareSculpture="ch5-locket"
        comparePhase={1.0}
        evidenceTopic="shame"
        evidenceAriaLabel="Open Evidence Key: Core Idea 1, Inherited Shame and Family Identity"
        onOpenEvidence={onOpenEvidence}
      />
    </section>
  );
}
