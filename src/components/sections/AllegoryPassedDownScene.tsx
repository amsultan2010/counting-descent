"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";
import TechniqueChapterPanel from "./TechniqueChapterPanel";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface AllegoryPassedDownSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function AllegoryPassedDownScene({ onOpenEvidence }: AllegoryPassedDownSceneProps) {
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
          scrollStore.s7 = self.progress;
          if (self.isActive) {
            setActiveChapter(7);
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
        ".ch7-stage",
        { autoAlpha: 0.35, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" },
        0
      );
      tl.fromTo(
        ".ch7-helix-word",
        { color: "#F3CE7A" },
        { color: "#FF8A38", duration: 0.4, ease: "none" },
        0.24
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-allegory-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label='Chapter VII: Core Idea II in "Passed Down"'
    >
      <TechniqueChapterPanel
        side="right"
        stageClassName="ch7-stage"
        label='Core Idea II · "Passed Down" (3 Techniques)'
        heading="Where 'a lineage' tracks oppression in society and jobs, 'Passed Down' traces colonialism inside his own DNA."
        techniques={[
          {
            number: 10,
            name: "Extended Colonial Metaphor",
            quote: (
              <>
                &ldquo;A colony of inconsistent color&rdquo; / &ldquo;The remnants of
                colonialism&rdquo;
              </>
            ),
            takeaway: "Maps political history directly onto the speaker's own face.",
          },
          {
            number: 11,
            name: "Biological / DNA Imagery",
            quote: (
              <>
                &ldquo;in this{" "}
                <span className="ch7-helix-word font-medium text-[#FF8A38]">double-helix</span> of
                a body&rdquo;
              </>
            ),
            takeaway: "Uses genetics language to show colonial history is coded into who he is.",
          },
          {
            number: 12,
            name: "Light & Dark Visual Contrast",
            quote: (
              <>
                &ldquo;light enough to illuminate the patches of darkness that emerge from beneath
                it&rdquo;
              </>
            ),
            takeaway: "Contrasts skin tones so history appears visibly rising through his skin.",
          },
        ]}
        compareLine="Core Idea II takeaway: institutional betrayal in public life vs. colonial evidence staring back in the mirror."
        evidenceTopic="allegory"
        evidenceAriaLabel="Open Evidence Key: Core Idea 2, Systemic Racism and Colonialism in Society vs. Biology"
        onOpenEvidence={onOpenEvidence}
      />
    </section>
  );
}
