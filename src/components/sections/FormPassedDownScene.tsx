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
          scrub: true,
          onUpdate: (self) => {
            scrollStore.s9 = self.progress;
            if (self.isActive) {
              setActiveChapter(9);
            }
          },
        },
      });

      gsap.set(".ch9-younger", { autoAlpha: 0, y: 10 });

      tl.fromTo(".ch9-patches", { y: -10 }, { y: 6, duration: 0.3, ease: "none" }, 0.14);
      tl.fromTo(".ch9-darkness", { y: 10 }, { y: -6, duration: 0.3, ease: "none" }, 0.14);

      tl.to(".ch9-forget", { opacity: 0.62, duration: 0.22, ease: "none" }, 0.44);
      tl.to(".ch9-younger", { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.44);

      tl.fromTo(
        ".ch9-compare",
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out" },
        0.62
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-form-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[180vh]"
      aria-label="Chapter IX: Poetic Form and Permanence in Passed Down"
    >
      {/* Right-aligned wider editorial column opposite the upright DNA Double Helix */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="flex w-full max-w-[44rem] flex-col items-end space-y-8 text-right lg:w-[49%] lg:border-l lg:border-[#F3CE7A]/22 lg:pl-12">
            <div className="flex flex-col items-end">
              <p className="ch9-patches font-serif font-normal text-[clamp(2.4rem,4.1vw,4.2rem)] leading-none text-[#FFFFFF]">
                &ldquo;patches
              </p>
              <div className="my-5 h-[1px] w-48 bg-[#F3CE7A]/75" aria-hidden="true" />
              <p className="ch9-darkness font-serif font-medium text-[clamp(2.4rem,4.1vw,4.2rem)] leading-none text-[#FF8A38]">
                of darkness&rdquo;
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-end gap-5 font-serif text-[clamp(1.4rem,2vw,1.95rem)]">
                <span className="ch9-forget font-normal text-[#FAF6EE]">
                  &ldquo;Sometimes I forget&rdquo;
                </span>
                <span className="h-5 w-[1px] bg-[#F3CE7A]/50" aria-hidden="true" />
                <span className="ch9-younger font-medium text-[#F3CE7A]">
                  &ldquo;When I was younger&rdquo;
                </span>
              </div>
            </div>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              Enjambment forces history to bleed across stanza breaks, resolving in quiet self-awareness rather than escape.
            </p>

            <p className="ch9-compare w-full border-t border-[#F3CE7A]/28 pt-6 text-pretty font-serif font-normal text-xl sm:text-2xl leading-[1.48] text-[#F3CE7A]">
              Active resistance to set history down vs. reflective reckoning with a body that remembers.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
