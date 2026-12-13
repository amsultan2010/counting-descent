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
        onLeave: () => {
          scrollStore.s2 = 1;
        },
        onLeaveBack: () => {
          scrollStore.s2 = 0;
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-thesis"
      ref={sectionRef}
      className="relative z-10 min-h-[245vh]"
      aria-label="Chapter II: Overarching Comparative Thesis"
    >
      {/* Text is printed directly onto the physical 3D open pages of Counting Descent.
          Semantic text below preserves full screen-reader accessibility verbatim. */}
      <div className="sr-only">
        <h2>Chapter II &middot; Overarching Comparative Thesis</h2>
        <p>
          Across &ldquo;a lineage&rdquo; and &ldquo;Passed Down&rdquo;, Clint Smith examines how
          Black identity is shaped by unchosen historical inheritances: one externalized through
          lineage, war, and labor, and the other internalized within complexion and DNA.
        </p>
        <p>
          &ldquo;a lineage&rdquo; (p. 24): External &middot; Patronymic &middot; Institutional
          &middot; Active Confrontation
        </p>
        <p>
          &ldquo;Passed Down&rdquo; (p. 36): Internal &middot; Maternal &middot; Biological &middot;
          Quiet Permanence
        </p>
        <p>
          Student B Integrated Model &middot; Three Conceptual Comparative Ideas &middot; Eighteen
          IB Literary Techniques
        </p>
      </div>
    </section>
  );
}
