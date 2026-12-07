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
      tl.to(".c3-caesura", { width: "4.5rem", duration: 0.22, ease: "none" }, 0.35);
      tl.fromTo(
        ".c3-anaphora-echo",
        { opacity: 0, y: 12 },
        { opacity: 0.13, y: 0, stagger: 0.05, duration: 0.16, ease: "none" },
        0.35
      );

      // Beat 2 exits completely before Beat 3 enters
      tl.to(".c3-beat-2", { autoAlpha: 0, y: -24, duration: 0.09, ease: "power2.in" }, 0.6);

      // Beat 3 enters
      tl.to(".c3-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);

      // "patches" glides vertically toward the 1px gold stanza divider into "of darkness"
      tl.fromTo(".c3-patches", { y: -12 }, { y: 8, duration: 0.15, ease: "none" }, 0.75);
      tl.fromTo(".c3-darkness", { y: 12 }, { y: -6, duration: 0.15, ease: "none" }, 0.75);

      // "Sometimes I forget" softens as "When I was younger" appears
      tl.to(".c3-forget", { opacity: 0.55, duration: 0.12, ease: "none" }, 0.85);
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
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        <div className="h-4" />

        {/* Center stage beats */}
        <div className="text-scrim relative mx-auto flex w-full max-w-6xl flex-1 items-center justify-center">
          {/* Beat 1: Intro Hook */}
          <div className="c3-beat-1 absolute inset-0 flex flex-col items-center justify-center text-center">
            <h2 className="max-w-5xl font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(3rem,6vw,6rem)] text-[#FFFFFF]">
              Structure shapes what can be reclaimed, and what remains.
            </h2>
          </div>

          {/* Beat 2: "a lineage" Lowercase, Wide Caesuras & Anaphora */}
          <div className="c3-beat-2 absolute inset-0 flex flex-col items-center justify-center gap-14 text-center">
            <div className="relative flex w-full flex-col items-center justify-center py-6">
              {/* Translucent golden anaphora echoes framing the line */}
              <div
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-16 select-none"
                aria-hidden="true"
              >
                <span className="c3-anaphora-echo font-serif italic font-semibold text-[clamp(2.4rem,5vw,5rem)] text-[#F3CE7A] -translate-y-16">
                  i am trying
                </span>
                <span className="c3-anaphora-echo font-serif italic font-semibold text-[clamp(2.4rem,5vw,5rem)] text-[#F3CE7A] translate-y-16">
                  i am trying
                </span>
              </div>

              <blockquote className="relative z-10 max-w-5xl font-serif font-medium tracking-[-0.015em] leading-[1.32] text-[clamp(2.15rem,3.9vw,4rem)] text-[#FFFFFF]">
                &ldquo;<span className="italic font-bold text-[#FF8A38]">i am trying</span> to pick
                it up
                <span className="c3-caesura inline-block w-6 align-baseline">{" "}</span>
                off the carpet and place it
                <span className="c3-caesura inline-block w-6 align-baseline">{" "}</span>
                back where it belongs&rdquo;
              </blockquote>
            </div>

            <p className="max-w-3xl font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
              Fractured spacing mirrors broken memory, yet repeated &ldquo;i am trying&rdquo; asserts active agency to confront and reposition the burden.
            </p>
          </div>

          {/* Beat 3: "Passed Down" Enjambed Couplets & Reflective Shift */}
          <div className="c3-beat-3 absolute inset-0 flex flex-col items-center justify-center gap-12 text-center">
            <div className="flex flex-col items-center">
              <p className="c3-patches font-serif italic font-semibold text-[clamp(2.8rem,5.2vw,5.2rem)] leading-none text-[#FFFFFF]">
                &ldquo;patches
              </p>
              <div className="my-6 h-[1px] w-56 bg-[#F3CE7A]/80" aria-hidden="true" />
              <p className="c3-darkness font-serif italic font-bold text-[clamp(2.8rem,5.2vw,5.2rem)] leading-none text-[#FF8A38]">
                of darkness&rdquo;
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-6 font-serif text-[clamp(1.6rem,2.5vw,2.35rem)]">
                <span className="c3-forget font-normal text-[#FAF6EE]">
                  &ldquo;Sometimes I forget&rdquo;
                </span>
                <span className="h-5 w-[1px] bg-[#F3CE7A]/55" aria-hidden="true" />
                <span className="c3-younger italic font-semibold text-[#F3CE7A]">
                  &ldquo;When I was younger&rdquo;
                </span>
              </div>
            </div>

            <p className="max-w-3xl font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
              Enjambment forces history to bleed across stanza breaks, resolving in quiet self-awareness rather than escape.
            </p>
          </div>
        </div>

        {/* Bottom Comparative Hairline (gold) */}
        <div className="text-scrim mx-auto w-full max-w-[1480px] border-t border-[#F3CE7A]/40 pt-4">
          <p className="font-serif italic font-medium text-xl sm:text-2xl text-[#F3CE7A]">
            Active resistance to set history down vs. reflective reckoning with a body that remembers.
          </p>
        </div>
      </div>
    </section>
  );
}
