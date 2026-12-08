"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { A_LINEAGE_LINES, PASSED_DOWN_COUPLETS } from "@/data/content";
import { scrollStore, setActiveChapter, setActiveSculpture } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function PoemsAnatomyScene() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom 42%",
        onEnter: () => setActiveSculpture("none"),
        onEnterBack: () => setActiveSculpture("none"),
      });

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          scrollStore.s3 = self.progress;
          if (self.isActive) {
            setActiveChapter(3);
          }
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-poems"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label="Chapter III: Primary Texts"
    >
      {/* Both full poems are printed directly onto the physical 3D open pages of Counting Descent.
          Semantic text below preserves full screen-reader accessibility. */}
      <div className="sr-only">
        <h2>a lineage (p. 24)</h2>
        {A_LINEAGE_LINES.map((line, i) => (
          <p key={i}>{line.segments.map((s) => s.text).join(" ")}</p>
        ))}
        <h2>Passed Down (p. 36)</h2>
        {PASSED_DOWN_COUPLETS.map((couplet, i) => (
          <div key={i}>
            {couplet.lines.map((line, j) => (
              <p key={j}>{line.map((s) => s.text).join("")}</p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
