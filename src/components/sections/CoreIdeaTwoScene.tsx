"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function CoreIdeaTwoScene() {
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
            scrollStore.s5 = self.progress;
            if (self.isActive) {
              setActiveChapter(5);
            }
          },
        },
      });

      gsap.set([".c2-beat-2", ".c2-beat-3"], { autoAlpha: 0, y: 26 });
      gsap.set(".c2-carpets", { autoAlpha: 0, y: -18 });

      // Beat 1 exits cleanly before Beat 2 enters (zero overlap)
      tl.to(".c2-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);

      // Beat 2 enters
      tl.to(".c2-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      // Split kinetic transition: "fought a war for his country" dissolves downward into bright orange "cleaned carpets for white folks"
      tl.to(".c2-war", { opacity: 0.54, y: 10, duration: 0.16, ease: "none" }, 0.4);
      tl.to(".c2-carpets", { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" }, 0.42);

      // Beat 2 exits completely before Beat 3 enters
      tl.to(".c2-beat-2", { autoAlpha: 0, y: -24, duration: 0.09, ease: "power2.in" }, 0.6);

      // Beat 3 enters
      tl.to(".c2-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-core-2"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label="Chapter V: Core Idea II, Political vs. Physical Allegory"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        {/* Top-left quiet gallery label */}
        <div className="mx-auto w-full max-w-[1440px]">
          <p className="font-sans text-[11px] uppercase tracking-[0.26em] text-[#D4A853]">
            Core Idea II &middot; Political vs. Physical Allegory
          </p>
        </div>

        {/* Center stage beats */}
        <div
          className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center"
          style={{ textShadow: "0 2px 28px rgba(5,5,5,0.95), 0 0 12px rgba(5,5,5,0.85)" }}
        >
          {/* Beat 1: Intro Hook */}
          <div className="c2-beat-1 absolute inset-0 flex flex-col items-center justify-center text-center">
            <h2 className="max-w-4xl font-serif font-light tracking-[-0.02em] leading-[1.08] text-[clamp(2.4rem,5.2vw,5.2rem)] text-[#F4EFE6]">
              Systemic oppression leaves its mark on both society and DNA.
            </h2>
          </div>

          {/* Beat 2: "a lineage" Political Allegory & Juxtaposition */}
          <div className="c2-beat-2 absolute inset-0 flex flex-col items-center justify-between py-12 text-center">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#F4EFE6]/62">
              &ldquo;a lineage&rdquo; &middot; Political Allegory &amp; Juxtaposition
            </p>

            <div className="flex flex-col items-center gap-5">
              <p className="c2-war font-serif font-light tracking-[-0.02em] leading-[1.12] text-[clamp(2rem,4vw,4rem)] text-[#F4EFE6]">
                &ldquo;fought a war for his country&rdquo;
              </p>
              <span className="h-8 w-[1px] bg-[#D4A853]/50" aria-hidden="true" />
              <p className="c2-carpets font-serif italic font-light tracking-[-0.02em] leading-[1.12] text-[clamp(2.1rem,4.3vw,4.3rem)] text-[#FF7F2A]">
                &ldquo;cleaned carpets for white folks&rdquo;
              </p>
            </div>

            <p className="max-w-2xl font-sans text-sm font-light leading-relaxed text-[#F4EFE6]/78">
              Pairing wartime service with segregated labor exposes a society that uses Black citizens as instruments and leaves them with nothing in return.
            </p>
          </div>

          {/* Beat 3: "Passed Down" Extended Colonial & Biological Metaphor */}
          <div className="c2-beat-3 absolute inset-0 flex flex-col items-center justify-between py-12 text-center">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#F4EFE6]/62">
              &ldquo;Passed Down&rdquo; &middot; Extended Colonial &amp; Biological Metaphor
            </p>

            <div className="max-w-4xl space-y-4">
              <p className="font-serif italic font-light tracking-[-0.02em] leading-[1.12] text-[clamp(2.2rem,4.4vw,4.4rem)] text-[#D4A853]">
                &ldquo;A colony of inconsistent color&rdquo;
              </p>
              <p className="font-serif font-light tracking-[-0.02em] leading-[1.18] text-[clamp(1.65rem,3.1vw,3.1rem)] text-[#F4EFE6]">
                &ldquo;remnants of colonialism in this{" "}
                <span className="italic text-[#FF7F2A]">double-helix</span> of a body&rdquo;
              </p>
            </div>

            <p className="max-w-2xl font-sans text-sm font-light leading-relaxed text-[#F4EFE6]/78">
              Calling his own genetics a &ldquo;colony&rdquo; shifts oppression from an outside institution into living biological evidence.
            </p>
          </div>
        </div>

        {/* Bottom Comparative Hairline (gold) */}
        <div className="mx-auto w-full max-w-[1440px] border-t border-[#D4A853]/35 pt-4">
          <p className="font-serif italic text-base sm:text-lg text-[#D4A853]/90">
            Institutional betrayal in public life vs. colonial history encoded inside the mirror.
          </p>
        </div>
      </div>
    </section>
  );
}
