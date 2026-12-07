"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function CoreIdeaThreeScene() {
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
            scrollStore.s6 = self.progress;
            if (self.isActive) {
              setActiveChapter(6);
            }
          },
        },
      });

      gsap.set([".c3-beat-2", ".c3-beat-3"], { autoAlpha: 0, y: 24 });
      gsap.set(".c3-younger", { autoAlpha: 0, y: 12 });

      // Strictly sequential beats with zero overlap
      tl.to(".c3-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);
      tl.to(".c3-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      tl.to(".c3-caesura", { width: "3.8rem", duration: 0.22, ease: "none" }, 0.35);
      tl.fromTo(
        ".c3-anaphora-echo",
        { opacity: 0, y: 10 },
        { opacity: 0.15, y: 0, stagger: 0.05, duration: 0.16, ease: "none" },
        0.35
      );

      tl.to(".c3-beat-2", { autoAlpha: 0, y: -24, duration: 0.09, ease: "power2.in" }, 0.6);
      tl.to(".c3-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);

      tl.fromTo(".c3-patches", { y: -10 }, { y: 6, duration: 0.15, ease: "none" }, 0.75);
      tl.fromTo(".c3-darkness", { y: 10 }, { y: -6, duration: 0.15, ease: "none" }, 0.75);

      tl.to(".c3-forget", { opacity: 0.65, duration: 0.12, ease: "none" }, 0.85);
      tl.to(".c3-younger", { autoAlpha: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.85);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-core-3"
      ref={sectionRef}
      className="relative z-10 min-h-[300vh]"
      aria-label="Chapter VI: Poetic Form"
    >
      {/* Card-free polarity flip: RIGHT 46% is pure obsidian editorial space; LEFT 54% holds resting Rifle + upright DNA Helix */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        <div className="h-4" />

        <div className="text-scrim relative mx-auto flex w-full max-w-[1520px] flex-1 items-center">
          {/* Beat 1 */}
          <div className="c3-beat-1 absolute right-0 top-1/2 w-full max-w-xl -translate-y-1/2 lg:max-w-[46%] lg:border-l lg:border-[#F3CE7A]/25 lg:pl-12">
            <h2 className="font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.8rem,4.8vw,4.9rem)] text-[#FFFFFF]">
              Structure shapes what can be reclaimed, and what remains.
            </h2>
          </div>

          {/* Beat 2: "a lineage" Lowercase, Wide Caesuras & Anaphora */}
          <div className="c3-beat-2 absolute right-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-8 lg:max-w-[46%] lg:border-l lg:border-[#F3CE7A]/25 lg:pl-12">
            <div className="relative py-4">
              <div
                className="pointer-events-none absolute inset-0 flex flex-col justify-between select-none"
                aria-hidden="true"
              >
                <span className="c3-anaphora-echo font-serif italic font-semibold text-4xl text-[#F3CE7A] -translate-y-4">
                  i am trying
                </span>
                <span className="c3-anaphora-echo font-serif italic font-semibold text-4xl text-[#F3CE7A] translate-y-4">
                  i am trying
                </span>
              </div>

              <blockquote className="relative z-10 font-serif font-medium tracking-[-0.015em] leading-[1.3] text-[clamp(2rem,3.3vw,3.4rem)] text-[#FFFFFF]">
                &ldquo;<span className="italic font-bold text-[#FF8A38]">i am trying</span> to pick
                it up
                <span className="c3-caesura inline-block w-5 align-baseline">{" "}</span>
                off the carpet and place it
                <span className="c3-caesura inline-block w-5 align-baseline">{" "}</span>
                back where it belongs&rdquo;
              </blockquote>
            </div>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Fractured spacing mirrors broken memory, yet repeated &ldquo;i am trying&rdquo; asserts active agency to confront and reposition the burden.
            </p>
          </div>

          {/* Beat 3: "Passed Down" Enjambed Couplets & Reflective Shift */}
          <div className="c3-beat-3 absolute right-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-8 lg:max-w-[46%] lg:border-l lg:border-[#F3CE7A]/25 lg:pl-12">
            <div className="flex flex-col items-start">
              <p className="c3-patches font-serif italic font-semibold text-[clamp(2.5rem,4.4vw,4.5rem)] leading-none text-[#FFFFFF]">
                &ldquo;patches
              </p>
              <div className="my-5 h-[1px] w-48 bg-[#F3CE7A]/80" aria-hidden="true" />
              <p className="c3-darkness font-serif italic font-bold text-[clamp(2.5rem,4.4vw,4.5rem)] leading-none text-[#FF8A38]">
                of darkness&rdquo;
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5 font-serif text-[clamp(1.45rem,2.2vw,2.1rem)]">
                <span className="c3-forget font-normal text-[#FAF6EE]">
                  &ldquo;Sometimes I forget&rdquo;
                </span>
                <span className="h-5 w-[1px] bg-[#F3CE7A]/55" aria-hidden="true" />
                <span className="c3-younger italic font-semibold text-[#F3CE7A]">
                  &ldquo;When I was younger&rdquo;
                </span>
              </div>
            </div>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Enjambment forces history to bleed across stanza breaks, resolving in quiet self-awareness rather than escape.
            </p>
          </div>
        </div>

        {/* Bottom Comparative Hairline */}
        <div className="text-scrim mx-auto w-full max-w-[1520px] border-t border-[#F3CE7A]/35 pt-4">
          <p className="font-serif italic font-medium text-xl sm:text-2xl text-[#F3CE7A]">
            Active resistance to set history down vs. reflective reckoning with a body that remembers.
          </p>
        </div>
      </div>
    </section>
  );
}
