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

      gsap.set([".c2-beat-2", ".c2-beat-3"], { autoAlpha: 0, y: 24 });
      gsap.set(".c2-carpets", { autoAlpha: 0, y: -16 });

      // Beat 1 exits cleanly before Beat 2 enters (zero overlap)
      tl.to(".c2-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);

      // Beat 2 enters
      tl.to(".c2-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      // Split kinetic transition
      tl.to(".c2-war", { opacity: 0.72, y: 6, duration: 0.16, ease: "none" }, 0.4);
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
      aria-label="Chapter V: Political vs. Physical Allegory"
    >
      {/* Dynamic Alternating Liquid Glass Panels around the Rifle & Helix Climax */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-6 py-10 sm:px-12 lg:px-16">
        <div className="h-4" />

        <div className="relative mx-auto flex w-full max-w-[1520px] flex-1 items-center">
          {/* Beat 1: Anchored at bottom-center-left so the opposing Rifle & Helix tower clearly above */}
          <div className="c2-beat-1 absolute bottom-8 left-0 w-full max-w-3xl">
            <div className="liquid-glass px-8 py-9 sm:px-11 sm:py-10">
              <h2 className="relative z-10 font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.5rem,4.6vw,4.7rem)] text-[#FFFFFF]">
                Systemic oppression leaves its mark on both society and DNA.
              </h2>
            </div>
          </div>

          {/* Beat 2: Left-side Liquid Glass for "a lineage" */}
          <div className="c2-beat-2 absolute left-0 top-1/2 w-full max-w-2xl -translate-y-1/2">
            <div className="liquid-glass px-8 py-10 sm:px-11 sm:py-12 space-y-7">
              <div className="relative z-10 flex flex-col gap-4">
                <p className="c2-war font-serif font-medium tracking-[-0.02em] leading-[1.1] text-[clamp(2rem,3.4vw,3.5rem)] text-[#FFFFFF]">
                  &ldquo;fought a war for his country&rdquo;
                </p>
                <span className="h-6 w-[1px] bg-[#F3CE7A]/65" aria-hidden="true" />
                <p className="c2-carpets font-serif italic font-bold tracking-[-0.02em] leading-[1.1] text-[clamp(2.2rem,3.8vw,3.9rem)] text-[#FF8A38]">
                  &ldquo;cleaned carpets for white folks&rdquo;
                </p>
              </div>

              <p className="relative z-10 border-t border-[#F3CE7A]/25 pt-5 font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
                Pairing wartime service with segregated labor exposes a society that uses Black citizens as instruments and leaves them with nothing in return.
              </p>
            </div>
          </div>

          {/* Beat 3: Flips to RIGHT-side Liquid Glass for "Passed Down" */}
          <div className="c2-beat-3 absolute right-0 top-1/2 w-full max-w-2xl -translate-y-1/2">
            <div className="liquid-glass px-8 py-10 sm:px-11 sm:py-12 space-y-7">
              <div className="relative z-10 space-y-4">
                <p className="font-serif italic font-bold tracking-[-0.02em] leading-[1.1] text-[clamp(2.2rem,3.9vw,4rem)] text-[#F3CE7A]">
                  &ldquo;A colony of inconsistent color&rdquo;
                </p>
                <p className="font-serif font-medium tracking-[-0.02em] leading-[1.16] text-[clamp(1.75rem,2.9vw,3rem)] text-[#FFFFFF]">
                  &ldquo;remnants of colonialism in this{" "}
                  <span className="italic font-bold text-[#FF8A38]">double-helix</span> of a
                  body&rdquo;
                </p>
              </div>

              <p className="relative z-10 border-t border-[#F3CE7A]/25 pt-5 font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
                Calling his own genetics a &ldquo;colony&rdquo; shifts oppression from an outside institution into living biological evidence.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Comparative Hairline */}
        <div className="text-scrim mx-auto w-full max-w-[1520px] border-t border-[#F3CE7A]/35 pt-4">
          <p className="font-serif italic font-medium text-xl sm:text-2xl text-[#F3CE7A]">
            Institutional betrayal in public life vs. colonial history encoded inside the mirror.
          </p>
        </div>
      </div>
    </section>
  );
}
