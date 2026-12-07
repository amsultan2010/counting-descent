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
      gsap.set(".c2-carpets", { autoAlpha: 0, y: -18 });

      // Beat 1 exits cleanly before Beat 2 enters (zero overlap)
      tl.to(".c2-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);

      // Beat 2 enters
      tl.to(".c2-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      // Split kinetic transition: "fought a war for his country" softens as "cleaned carpets for white folks" ignites
      tl.to(".c2-war", { opacity: 0.7, y: 8, duration: 0.16, ease: "none" }, 0.4);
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
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        <div className="h-4" />

        {/* Center stage beats */}
        <div className="text-scrim relative mx-auto flex w-full max-w-6xl flex-1 items-center justify-center">
          {/* Beat 1: Intro Hook */}
          <div className="c2-beat-1 absolute inset-0 flex flex-col items-center justify-center text-center">
            <h2 className="max-w-5xl font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(3rem,6vw,6rem)] text-[#FFFFFF]">
              Systemic oppression leaves its mark on both society and DNA.
            </h2>
          </div>

          {/* Beat 2: "a lineage" */}
          <div className="c2-beat-2 absolute inset-0 flex flex-col items-center justify-center gap-10 text-center">
            <div className="flex flex-col items-center gap-5">
              <p className="c2-war font-serif font-medium tracking-[-0.02em] leading-[1.1] text-[clamp(2.3rem,4.5vw,4.6rem)] text-[#FFFFFF]">
                &ldquo;fought a war for his country&rdquo;
              </p>
              <span className="h-9 w-[1px] bg-[#F3CE7A]/65" aria-hidden="true" />
              <p className="c2-carpets font-serif italic font-bold tracking-[-0.02em] leading-[1.1] text-[clamp(2.5rem,4.9vw,5rem)] text-[#FF8A38]">
                &ldquo;cleaned carpets for white folks&rdquo;
              </p>
            </div>

            <p className="max-w-3xl font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
              Pairing wartime service with segregated labor exposes a society that uses Black citizens as instruments and leaves them with nothing in return.
            </p>
          </div>

          {/* Beat 3: "Passed Down" */}
          <div className="c2-beat-3 absolute inset-0 flex flex-col items-center justify-center gap-10 text-center">
            <div className="max-w-5xl space-y-5">
              <p className="font-serif italic font-bold tracking-[-0.02em] leading-[1.1] text-[clamp(2.6rem,5vw,5.1rem)] text-[#F3CE7A]">
                &ldquo;A colony of inconsistent color&rdquo;
              </p>
              <p className="font-serif font-medium tracking-[-0.02em] leading-[1.15] text-[clamp(2rem,3.6vw,3.7rem)] text-[#FFFFFF]">
                &ldquo;remnants of colonialism in this{" "}
                <span className="italic font-bold text-[#FF8A38]">double-helix</span> of a
                body&rdquo;
              </p>
            </div>

            <p className="max-w-3xl font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
              Calling his own genetics a &ldquo;colony&rdquo; shifts oppression from an outside institution into living biological evidence.
            </p>
          </div>
        </div>

        {/* Bottom Comparative Hairline (gold) */}
        <div className="text-scrim mx-auto w-full max-w-[1480px] border-t border-[#F3CE7A]/40 pt-4">
          <p className="font-serif italic font-medium text-xl sm:text-2xl text-[#F3CE7A]">
            Institutional betrayal in public life vs. colonial history encoded inside the mirror.
          </p>
        </div>
      </div>
    </section>
  );
}
