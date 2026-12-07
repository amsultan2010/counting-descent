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

      gsap.set([".c3-beat-2", ".c3-beat-3"], { autoAlpha: 0, y: 26 });
      gsap.set(".c3-younger", { autoAlpha: 0, y: 12 });

      // Beat 1 exits cleanly before Beat 2 enters (zero overlap)
      tl.to(".c3-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);

      // Beat 2 enters: Lowercase, Wide Caesuras & Anaphora
      tl.to(".c3-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      // Widen caesura gaps & gently layer translucent golden echoes of "i am trying"
      tl.to(".c3-caesura", { width: "4.5rem", duration: 0.22, ease: "none" }, 0.35);
      tl.fromTo(
        ".c3-anaphora-echo",
        { opacity: 0, y: 12 },
        { opacity: 0.1, y: 0, stagger: 0.05, duration: 0.16, ease: "none" },
        0.35
      );

      // Beat 2 exits completely before Beat 3 enters
      tl.to(".c3-beat-2", { autoAlpha: 0, y: -24, duration: 0.09, ease: "power2.in" }, 0.6);

      // Beat 3 enters: Enjambed Couplets & Reflective Shift
      tl.to(".c3-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);

      // "patches" glides vertically toward the 1px gold stanza divider into "of darkness"
      tl.fromTo(".c3-patches", { y: -12 }, { y: 8, duration: 0.15, ease: "none" }, 0.75);
      tl.fromTo(".c3-darkness", { y: 12 }, { y: -6, duration: 0.15, ease: "none" }, 0.75);

      // "Sometimes I forget" dissolves smoothly into "When I was younger"
      tl.to(".c3-forget", { opacity: 0.32, duration: 0.12, ease: "none" }, 0.85);
      tl.to(".c3-younger", { autoAlpha: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.85);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-core-3"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label="Chapter VI: Core Idea III, Poetic Form"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        {/* Top-left quiet gallery label */}
        <div className="mx-auto w-full max-w-[1440px]">
          <p className="font-sans text-[11px] uppercase tracking-[0.26em] text-[#D4A853]">
            Core Idea III &middot; Poetic Form
          </p>
        </div>

        {/* Center stage beats */}
        <div
          className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center"
          style={{ textShadow: "0 2px 28px rgba(5,5,5,0.95), 0 0 12px rgba(5,5,5,0.85)" }}
        >
          {/* Beat 1: Intro Hook */}
          <div className="c3-beat-1 absolute inset-0 flex flex-col items-center justify-center text-center">
            <h2 className="max-w-4xl font-serif font-light tracking-[-0.02em] leading-[1.08] text-[clamp(2.4rem,5.2vw,5.2rem)] text-[#F4EFE6]">
              Structure shapes what can be reclaimed, and what remains.
            </h2>
          </div>

          {/* Beat 2: "a lineage" Lowercase, Wide Caesuras & Anaphora */}
          <div className="c3-beat-2 absolute inset-0 flex flex-col items-center justify-between py-12 text-center">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#F4EFE6]/62">
              &ldquo;a lineage&rdquo; &middot; Lowercase, Wide Caesuras &amp; Anaphora
            </p>

            <div className="relative flex w-full flex-col items-center justify-center">
              {/* Translucent golden anaphora echoes framing the line */}
              <div
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-10 select-none"
                aria-hidden="true"
              >
                <span className="c3-anaphora-echo font-serif italic text-[clamp(2.2rem,4.6vw,4.6rem)] text-[#D4A853] -translate-y-16">
                  i am trying
                </span>
                <span className="c3-anaphora-echo font-serif italic text-[clamp(2.2rem,4.6vw,4.6rem)] text-[#D4A853] translate-y-16">
                  i am trying
                </span>
              </div>

              <blockquote className="relative z-10 max-w-5xl font-serif font-light tracking-[-0.015em] leading-[1.35] text-[clamp(1.75rem,3.3vw,3.35rem)] text-[#F4EFE6]">
                &ldquo;<span className="italic text-[#FF7F2A]">i am trying</span> to pick it up
                <span className="c3-caesura inline-block w-6 align-baseline">{" "}</span>
                off the carpet and place it
                <span className="c3-caesura inline-block w-6 align-baseline">{" "}</span>
                back where it belongs&rdquo;
              </blockquote>
            </div>

            <p className="max-w-2xl font-sans text-sm font-light leading-relaxed text-[#F4EFE6]/78">
              Fractured spacing mirrors broken memory, yet repeated &ldquo;i am trying&rdquo; asserts active agency to confront and reposition the burden.
            </p>
          </div>

          {/* Beat 3: "Passed Down" Enjambed Couplets & Reflective Shift */}
          <div className="c3-beat-3 absolute inset-0 flex flex-col items-center justify-between py-12 text-center">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#F4EFE6]/62">
              &ldquo;Passed Down&rdquo; &middot; Enjambed Couplets &amp; Reflective Shift
            </p>

            <div className="flex flex-col items-center">
              <p className="c3-patches font-serif italic font-light text-[clamp(2.3rem,4.4vw,4.4rem)] leading-none text-[#F4EFE6]">
                &ldquo;patches
              </p>
              <div className="my-5 h-[1px] w-48 bg-[#D4A853]/70" aria-hidden="true" />
              <p className="c3-darkness font-serif italic font-light text-[clamp(2.3rem,4.4vw,4.4rem)] leading-none text-[#FF7F2A]">
                of darkness&rdquo;
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-6 font-serif text-[clamp(1.25rem,2vw,1.85rem)]">
                <span className="c3-forget text-[#F4EFE6]/85">&ldquo;Sometimes I forget&rdquo;</span>
                <span className="h-4 w-[1px] bg-[#D4A853]/45" aria-hidden="true" />
                <span className="c3-younger italic text-[#D4A853]">&ldquo;When I was younger&rdquo;</span>
              </div>
            </div>

            <p className="max-w-2xl font-sans text-sm font-light leading-relaxed text-[#F4EFE6]/78">
              Enjambment forces history to bleed across stanza breaks, resolving in quiet self-awareness rather than escape.
            </p>
          </div>
        </div>

        {/* Bottom Comparative Hairline (gold) */}
        <div className="mx-auto w-full max-w-[1440px] border-t border-[#D4A853]/35 pt-4">
          <p className="font-serif italic text-base sm:text-lg text-[#D4A853]/90">
            Active resistance to set history down vs. reflective reckoning with a body that remembers.
          </p>
        </div>
      </div>
    </section>
  );
}
