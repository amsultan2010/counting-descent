"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ThesisScene() {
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
          scrollStore.s2 = self.progress;
          if (self.isActive) {
            setActiveChapter(2);
          }
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-thesis"
      ref={sectionRef}
      className="relative z-10 min-h-[250vh]"
      aria-label="Chapter II: Overarching Thesis"
    >
      {/* Text is printed directly onto the physical 3D open pages of Counting Descent (zero floating cards).
          Semantic text below preserves full screen-reader accessibility. */}
      <div className="sr-only">
        <h2>Overarching Comparative Thesis</h2>
        <p>
          Both poems confront histories the speaker never chose. In &ldquo;a lineage&rdquo;,
          inheritance stays external and political through a family name, a war, and a gun. In
          &ldquo;Passed Down&rdquo;, that same history becomes corporeal, written directly into
          skin, freckles, and DNA.
        </p>
        <p>a lineage (p. 24): External, political, active struggle.</p>
        <p>Passed Down (p. 36): Internal, corporeal, quiet permanence.</p>
      </div>
    </section>
  );
}
