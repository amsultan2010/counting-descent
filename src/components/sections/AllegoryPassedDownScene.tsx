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
          scrub: 1.0,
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
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" },
        0.5
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-allegory-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[240vh]"
      aria-label="Chapter VII: Bodily Colonialism in Passed Down"
    >
      {/* Strictly RIGHT 44% pure obsidian room — LEFT 56% showcases the VERTICAL RIFLE ENCASED INSIDE THE DNA DOUBLE HELIX! */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="text-scrim relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="w-full max-w-xl space-y-8 lg:w-[44%] lg:border-l lg:border-[#F3CE7A]/25 lg:pl-12">
            <div className="space-y-4">
              <p className="font-serif italic font-bold tracking-[-0.02em] leading-[1.08] text-[clamp(2.3rem,3.9vw,4rem)] text-[#F3CE7A]">
                &ldquo;A colony of inconsistent color&rdquo;
              </p>
              <p className="font-serif font-medium tracking-[-0.02em] leading-[1.16] text-[clamp(1.85rem,2.9vw,3rem)] text-[#FFFFFF]">
                &ldquo;remnants of colonialism in this{" "}
                <span className="italic font-bold text-[#FF8A38]">double-helix</span> of a
                body&rdquo;
              </p>
            </div>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Calling his own genetics a &ldquo;colony&rdquo; shifts oppression from an outside institution into living biological evidence.
            </p>

            <p className="ch7-compare border-t border-[#F3CE7A]/30 pt-6 font-serif italic font-medium text-xl sm:text-2xl leading-[1.45] text-[#F3CE7A]">
              Institutional betrayal in public life vs. colonial history encoded inside the mirror.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
