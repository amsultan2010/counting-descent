"use client";

import { useRef } from "react";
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

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            scrollStore.s7 = self.progress;
            if (self.isActive) {
              setActiveChapter(7);
            }
          },
        },
      });

      tl.fromTo(
        ".ch7-compare",
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" },
        0.45
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-allegory-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[190vh]"
      aria-label="Chapter VII: Bodily Colonialism in Passed Down"
    >
      {/* Right-aligned wider editorial column opposite the Vertical Rifle inside the DNA Double Helix */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="flex w-full max-w-[44rem] flex-col items-end space-y-8 text-right lg:w-[49%] lg:border-l lg:border-[#F3CE7A]/22 lg:pl-12">
            <div className="space-y-4">
              <p className="text-balance font-serif font-medium tracking-[-0.015em] leading-[1.1] text-[clamp(2.2rem,3.5vw,3.6rem)] text-[#F3CE7A]">
                &ldquo;A colony of inconsistent color&rdquo;
              </p>
              <p className="text-balance font-serif font-normal tracking-[-0.015em] leading-[1.18] text-[clamp(1.8rem,2.75vw,2.85rem)] text-[#FFFFFF]">
                &ldquo;remnants of colonialism in this{" "}
                <span className="font-medium text-[#FF8A38]">double-helix</span> of a body&rdquo;
              </p>
            </div>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              Calling his own genetics a &ldquo;colony&rdquo; shifts oppression from an outside institution into living biological evidence.
            </p>

            <p className="ch7-compare w-full border-t border-[#F3CE7A]/28 pt-6 text-pretty font-serif font-normal text-xl sm:text-2xl leading-[1.48] text-[#F3CE7A]">
              Institutional betrayal in public life vs. colonial history encoded inside the mirror.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
