"use client";

import { useRef, type CSSProperties } from "react";
import { Glass } from "glisse";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function AllegoryPassedDownScene() {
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
        { autoAlpha: 0.25, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" },
        0
      );
      tl.fromTo(
        ".ch7-compare",
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.26, ease: "power2.out" },
        0.46
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-allegory-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label="Chapter VII: Extended Colonial and Biological Metaphor in Passed Down"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 pt-16 pb-10 sm:px-14 sm:pr-20 lg:px-20 lg:pr-24">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="ch7-stage flex w-full max-w-[44rem] flex-col items-end space-y-6 text-right lg:w-[49%] lg:border-l lg:border-[#F3CE7A]/22 lg:pl-12">
            <Glass
              variant="clear"
              className="inline-block"
              style={
                {
                  borderRadius: 999,
                  padding: "6px 16px",
                  "--lg-rim-shine": 0.72,
                  "--lg-glass-dispersion": 1,
                } as CSSProperties
              }
            >
              <p className="font-serif text-sm sm:text-base font-medium tracking-[0.03em] text-[#F3CE7A]">
                Colonial &amp; Biological Metaphor · &ldquo;Passed Down&rdquo;
              </p>
            </Glass>

            <div className="space-y-4">
              <p className="text-balance font-serif font-medium tracking-[-0.015em] leading-[1.1] text-[clamp(2.2rem,3.4vw,3.5rem)] text-[#F3CE7A]">
                &ldquo;A colony of inconsistent color&rdquo;
              </p>
              <p className="text-balance font-serif font-normal tracking-[-0.015em] leading-[1.18] text-[clamp(1.8rem,2.7vw,2.8rem)] text-[#FFFFFF]">
                &ldquo;remnants of colonialism in this{" "}
                <span className="font-medium text-[#FF8A38]">double-helix</span> of a body&rdquo;
              </p>
            </div>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              Through an extended metaphor fusing imperial conquest with human genetics, Smith relocates systemic oppression from external institutions into living anatomical proof.
            </p>

            <Glass
              interactive
              style={
                {
                  borderRadius: 24,
                  padding: "20px 24px",
                  "--lg-glass": "rgb(255 244 226 / 0.085)",
                  "--lg-blur": "10px",
                  "--lg-glass-zoom": 1.04,
                  "--lg-rim-shine": 0.68,
                  "--lg-glass-dispersion": 1,
                } as CSSProperties
              }
              className="ch7-compare w-full"
            >
              <p className="text-pretty font-serif font-normal text-lg sm:text-xl leading-[1.52] text-[#F3CE7A]">
                Paired together, civic betrayal in public life and colonial history encoded in the mirror reveal how racism governs both social status and self-perception.
              </p>
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}
