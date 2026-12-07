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
          scrub: 0.55,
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

      // Beat 1 exits cleanly before Beat 2 enters (zero overlap)
      tl.to(".c3-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);

      // Beat 2 enters
      tl.to(".c3-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      // Widen caesura gaps & gently layer translucent golden echoes of "i am trying"
      tl.to(".c3-caesura", { width: "3.6rem", duration: 0.22, ease: "none" }, 0.35);
      tl.fromTo(
        ".c3-anaphora-echo",
        { opacity: 0, y: 10 },
        { opacity: 0.15, y: 0, stagger: 0.05, duration: 0.16, ease: "none" },
        0.35
      );

      // Beat 2 exits completely before Beat 3 enters
      tl.to(".c3-beat-2", { autoAlpha: 0, y: -24, duration: 0.09, ease: "power2.in" }, 0.6);

      // Beat 3 enters
      tl.to(".c3-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);

      // "patches" glides vertically across the gold stanza divider into "of darkness"
      tl.fromTo(".c3-patches", { y: -10 }, { y: 6, duration: 0.15, ease: "none" }, 0.75);
      tl.fromTo(".c3-darkness", { y: 10 }, { y: -6, duration: 0.15, ease: "none" }, 0.75);

      // "Sometimes I forget" softens as "When I was younger" appears
      tl.to(".c3-forget", { opacity: 0.62, duration: 0.12, ease: "none" }, 0.85);
      tl.to(".c3-younger", { autoAlpha: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.85);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-core-3"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label="Chapter VI: Poetic Form"
    >
      {/* Polarity Flip: RIGHT-Anchored Liquid Glass Stage while the resting Rifle & upright DNA Helix command the LEFT half */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-6 py-10 sm:px-12 lg:px-16">
        <div className="h-4" />

        <div className="relative mx-auto flex w-full max-w-[1520px] flex-1 items-center">
          {/* Beat 1: Right-aligned bold hook */}
          <div className="c3-beat-1 absolute right-0 top-1/2 w-full max-w-2xl -translate-y-1/2">
            <div className="liquid-glass px-8 py-10 sm:px-11 sm:py-12">
              <h2 className="relative z-10 font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.6rem,4.6vw,4.7rem)] text-[#FFFFFF]">
                Structure shapes what can be reclaimed, and what remains.
              </h2>
            </div>
          </div>

          {/* Beat 2: Right-aligned Liquid Glass for "a lineage" form */}
          <div className="c3-beat-2 absolute right-0 top-1/2 w-full max-w-2xl -translate-y-1/2">
            <div className="liquid-glass px-8 py-10 sm:px-11 sm:py-12 space-y-7">
              <div className="relative z-10 py-3">
                <div
                  className="pointer-events-none absolute inset-0 flex flex-col justify-between select-none"
                  aria-hidden="true"
                >
                  <span className="c3-anaphora-echo font-serif italic font-semibold text-4xl text-[#F3CE7A] -translate-y-3">
                    i am trying
                  </span>
                  <span className="c3-anaphora-echo font-serif italic font-semibold text-4xl text-[#F3CE7A] translate-y-3">
                    i am trying
                  </span>
                </div>

                <blockquote className="relative z-10 font-serif font-medium tracking-[-0.015em] leading-[1.3] text-[clamp(1.95rem,3.2vw,3.3rem)] text-[#FFFFFF]">
                  &ldquo;<span className="italic font-bold text-[#FF8A38]">i am trying</span> to
                  pick it up
                  <span className="c3-caesura inline-block w-5 align-baseline">{" "}</span>
                  off the carpet and place it
                  <span className="c3-caesura inline-block w-5 align-baseline">{" "}</span>
                  back where it belongs&rdquo;
                </blockquote>
              </div>

              <p className="relative z-10 border-t border-[#F3CE7A]/25 pt-5 font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
                Fractured spacing mirrors broken memory, yet repeated &ldquo;i am trying&rdquo; asserts active agency to confront and reposition the burden.
              </p>
            </div>
          </div>

          {/* Beat 3: Right-aligned Liquid Glass for "Passed Down" form */}
          <div className="c3-beat-3 absolute right-0 top-1/2 w-full max-w-2xl -translate-y-1/2">
            <div className="liquid-glass px-8 py-10 sm:px-11 sm:py-12 space-y-7">
              <div className="relative z-10 flex flex-col items-start">
                <p className="c3-patches font-serif italic font-semibold text-[clamp(2.4rem,4.2vw,4.3rem)] leading-none text-[#FFFFFF]">
                  &ldquo;patches
                </p>
                <div className="my-5 h-[1px] w-48 bg-[#F3CE7A]/80" aria-hidden="true" />
                <p className="c3-darkness font-serif italic font-bold text-[clamp(2.4rem,4.2vw,4.3rem)] leading-none text-[#FF8A38]">
                  of darkness&rdquo;
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5 font-serif text-[clamp(1.4rem,2.1vw,2rem)]">
                  <span className="c3-forget font-normal text-[#FAF6EE]">
                    &ldquo;Sometimes I forget&rdquo;
                  </span>
                  <span className="h-5 w-[1px] bg-[#F3CE7A]/55" aria-hidden="true" />
                  <span className="c3-younger italic font-semibold text-[#F3CE7A]">
                    &ldquo;When I was younger&rdquo;
                  </span>
                </div>
              </div>

              <p className="relative z-10 border-t border-[#F3CE7A]/25 pt-5 font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
                Enjambment forces history to bleed across stanza breaks, resolving in quiet self-awareness rather than escape.
              </p>
            </div>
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
