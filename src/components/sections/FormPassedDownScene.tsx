"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function FormPassedDownScene() {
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
            scrollStore.s9 = self.progress;
            if (self.isActive) {
              setActiveChapter(9);
            }
          },
        },
      });

      gsap.set(".ch9-younger", { autoAlpha: 0, y: 12 });

      // "patches" glides down toward the 1px gold stanza divider into "of darkness"
      tl.fromTo(".ch9-patches", { y: -12 }, { y: 6, duration: 0.32, ease: "none" }, 0.18);
      tl.fromTo(".ch9-darkness", { y: 12 }, { y: -6, duration: 0.32, ease: "none" }, 0.18);

      // Reflective shift: "Sometimes I forget" softens as "When I was younger" emerges
      tl.to(".ch9-forget", { opacity: 0.62, duration: 0.22, ease: "none" }, 0.48);
      tl.to(".ch9-younger", { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out" }, 0.48);

      tl.fromTo(
        ".ch9-compare",
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" },
        0.65
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-form-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[220vh]"
      aria-label="Chapter IX: Poetic Form and Permanence in Passed Down"
    >
      {/* Strictly RIGHT 44% pure obsidian room — LEFT 56% holds the tall, anchored, upright 3D DNA Double Helix */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="text-scrim relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="w-full max-w-xl space-y-8 lg:w-[44%] lg:border-l lg:border-[#F3CE7A]/25 lg:pl-12">
            <div className="flex flex-col items-start">
              <p className="ch9-patches font-serif italic font-semibold text-[clamp(2.5rem,4.4vw,4.5rem)] leading-none text-[#FFFFFF]">
                &ldquo;patches
              </p>
              <div className="my-5 h-[1px] w-48 bg-[#F3CE7A]/80" aria-hidden="true" />
              <p className="ch9-darkness font-serif italic font-bold text-[clamp(2.5rem,4.4vw,4.5rem)] leading-none text-[#FF8A38]">
                of darkness&rdquo;
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5 font-serif text-[clamp(1.45rem,2.1vw,2rem)]">
                <span className="ch9-forget font-normal text-[#FAF6EE]">
                  &ldquo;Sometimes I forget&rdquo;
                </span>
                <span className="h-5 w-[1px] bg-[#F3CE7A]/55" aria-hidden="true" />
                <span className="ch9-younger italic font-semibold text-[#F3CE7A]">
                  &ldquo;When I was younger&rdquo;
                </span>
              </div>
            </div>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Enjambment forces history to bleed across stanza breaks, resolving in quiet self-awareness rather than escape.
            </p>

            <p className="ch9-compare border-t border-[#F3CE7A]/30 pt-6 font-serif italic font-medium text-xl sm:text-2xl leading-[1.45] text-[#F3CE7A]">
              Active resistance to set history down vs. reflective reckoning with a body that remembers.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
