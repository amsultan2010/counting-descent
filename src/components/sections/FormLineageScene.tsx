"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";
import TechniqueChapterPanel from "./TechniqueChapterPanel";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface FormLineageSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function FormLineageScene({ onOpenEvidence }: FormLineageSceneProps) {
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
          scrollStore.s8 = self.progress;
          if (self.isActive) {
            setActiveChapter(8);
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
        ".ch8-caesura-bar",
        { scaleX: 0.35, opacity: 0.35 },
        { scaleX: 1, opacity: 0.8, duration: 0.4, ease: "none" },
        0.28
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-form-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-screen"
      aria-label='Chapter VIII: Core Idea III in "a lineage"'
    >
      <TechniqueChapterPanel
        side="left"
        stageClassName="ch8-stage"
        label='Core Idea III · "a lineage" (3 Techniques)'
        heading="Poetic form decides which histories can be pushed back against, and which ones stay permanent."
        openerSculpture="ch8-caesura"
        openerPhase={0.0}
        techniques={[
          {
            number: 13,
            name: "All Lowercase & Zero Punctuation",
            quote: <>&ldquo;i was named... back where it belongs&rdquo;</>,
            takeaway:
              "Removes sentence stops so three generations blur together in one unbroken block.",
            sculpture: "ch8-caesura",
            beatPhase: 0.0,
          },
          {
            number: 14,
            name: "Wide Internal Gaps / Caesuras",
            quote: (
              <>
                &ldquo;the gun left his hand
                <span
                  className="inline-flex w-8 items-center justify-center align-middle"
                  aria-hidden="true"
                >
                  <span className="ch8-caesura-bar block h-[1px] w-5 origin-center bg-[#F3CE7A]/70" />
                </span>
                but i don&apos;t think it ever left him&rdquo;
              </>
            ),
            takeaway:
              "Visual spaces across every line mimic hesitation and tangled, broken memory.",
            sculpture: "ch8-caesura",
            beatPhase: 1.0,
          },
          {
            number: 15,
            name: "Anaphora & Active Closing",
            quote: (
              <>
                &ldquo;<span className="font-medium text-[#FF8A38]">i am trying</span> to
                disentangle...&rdquo; / &ldquo;
                <span className="font-medium text-[#FF8A38]">i am trying</span> to pick it up off
                the carpet and place it back where it belongs&rdquo;
              </>
            ),
            takeaway:
              'Repeating "i am trying" claims active agency to confront and set the burden down.',
            sculpture: "ch8-pedestal",
            beatPhase: 1.0,
          },
        ]}
        compareLine="Compare with 'Passed Down': fractured form fighting for active control vs. spilling couplets that settle into quiet permanence."
        compareSculpture="ch8-pedestal"
        comparePhase={1.0}
        evidenceTopic="form"
        evidenceAriaLabel="Open Evidence Key: Core Idea 3, Poetic Form and Tone"
        onOpenEvidence={onOpenEvidence}
      />
    </section>
  );
}
