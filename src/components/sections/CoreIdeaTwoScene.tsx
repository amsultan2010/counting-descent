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
          scrub: 1.0,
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

      // Strictly sequential beats with zero overlap
      tl.to(".c2-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);
      tl.to(".c2-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      tl.to(".c2-war", { opacity: 0.72, y: 6, duration: 0.16, ease: "none" }, 0.4);
      tl.to(".c2-carpets", { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" }, 0.42);

      tl.to(".c2-beat-2", { autoAlpha: 0, y: -24, duration: 0.09, ease: "power2.in" }, 0.6);
      tl.to(".c2-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-core-2"
      ref={sectionRef}
      className="relative z-10 min-h-[300vh]"
      aria-label="Chapter V: Political vs. Physical Allegory"
    >
      {/* Card-free dynamic split: Beats 1 & 2 own LEFT clean space while Rifle & Helix command RIGHT;
          Beat 3 flips to RIGHT clean space as Rifle & Helix sweep LEFT */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        <div className="h-4" />

        <div className="text-scrim relative mx-auto flex w-full max-w-[1520px] flex-1 items-center">
          {/* Beat 1: Left-anchored */}
          <div className="c2-beat-1 absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 lg:max-w-[44%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <h2 className="font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.8rem,4.8vw,4.9rem)] text-[#FFFFFF]">
              Systemic oppression leaves its mark on both society and DNA.
            </h2>
          </div>

          {/* Beat 2: Left-anchored for "a lineage" */}
          <div className="c2-beat-2 absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-8 lg:max-w-[44%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <div className="flex flex-col gap-4">
              <p className="c2-war font-serif font-medium tracking-[-0.02em] leading-[1.1] text-[clamp(2rem,3.4vw,3.5rem)] text-[#FFFFFF]">
                &ldquo;fought a war for his country&rdquo;
              </p>
              <span className="h-7 w-[1px] bg-[#F3CE7A]/70" aria-hidden="true" />
              <p className="c2-carpets font-serif italic font-bold tracking-[-0.02em] leading-[1.1] text-[clamp(2.2rem,3.8vw,3.9rem)] text-[#FF8A38]">
                &ldquo;cleaned carpets for white folks&rdquo;
              </p>
            </div>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Pairing wartime service with segregated labor exposes a society that uses Black citizens as instruments and leaves them with nothing in return.
            </p>
          </div>

          {/* Beat 3: Flips cleanly to RIGHT-anchored for "Passed Down" */}
          <div className="c2-beat-3 absolute right-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-8 lg:max-w-[44%] lg:border-l lg:border-[#F3CE7A]/25 lg:pl-12">
            <div className="space-y-4">
              <p className="font-serif italic font-bold tracking-[-0.02em] leading-[1.1] text-[clamp(2.3rem,3.9vw,4rem)] text-[#F3CE7A]">
                &ldquo;A colony of inconsistent color&rdquo;
              </p>
              <p className="font-serif font-medium tracking-[-0.02em] leading-[1.16] text-[clamp(1.85rem,3vw,3.1rem)] text-[#FFFFFF]">
                &ldquo;remnants of colonialism in this{" "}
                <span className="italic font-bold text-[#FF8A38]">double-helix</span> of a
                body&rdquo;
              </p>
            </div>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Calling his own genetics a &ldquo;colony&rdquo; shifts oppression from an outside institution into living biological evidence.
            </p>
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
