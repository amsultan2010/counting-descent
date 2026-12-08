"use client";

import { useRef, type CSSProperties } from "react";
import { Glass } from "glisse";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface FormPassedDownSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function FormPassedDownScene({ onOpenEvidence }: FormPassedDownSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          scrollStore.s9 = self.progress;
          if (self.isActive) {
            setActiveChapter(9);
          }
        },
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      gsap.set(".ch9-younger", { autoAlpha: 0, y: 10 });

      tl.fromTo(
        ".ch9-stage",
        { autoAlpha: 0.25, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" },
        0
      );
      tl.fromTo(".ch9-patches", { y: -10 }, { y: 6, duration: 0.3, ease: "none" }, 0.18);
      tl.fromTo(".ch9-darkness", { y: 10 }, { y: -6, duration: 0.3, ease: "none" }, 0.18);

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
      className="relative z-10 min-h-[250vh]"
      aria-label="Chapter IX: Enjambed Couplets and Temporal Shift in Passed Down"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 pt-16 pb-10 sm:px-14 sm:pr-20 lg:px-20 lg:pr-24">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="ch9-stage flex w-full max-w-[44rem] flex-col items-end space-y-6 text-right lg:w-[49%] lg:border-l lg:border-[#F3CE7A]/22 lg:pl-12">
            <Glass
              variant="clear"
              className="inline-block"
              style={
                {
                  borderRadius: 14,
                  padding: "6px 16px",
                  "--lg-glass-bend": 1.5,
                  "--lg-glass-depth": 0.5,
                  "--lg-glass-zoom": 1.06,
                  "--lg-glass-dispersion": 0.45,
                  "--lg-rim-shine": 1,
                } as CSSProperties
              }
            >
              <p className="font-serif text-sm sm:text-base font-medium tracking-[0.03em] text-[#F3CE7A]">
                Enjambed Couplets &amp; Temporal Shift · &ldquo;Passed Down&rdquo;
              </p>
            </Glass>

            <div className="flex flex-col items-end">
              <p className="ch9-patches font-serif font-normal text-[clamp(2.4rem,4vw,4.1rem)] leading-none text-[#FFFFFF]">
                &ldquo;patches
              </p>
              <div className="my-5 h-[1px] w-48 bg-[#F3CE7A]/75" aria-hidden="true" />
              <p className="ch9-darkness font-serif font-medium text-[clamp(2.4rem,4vw,4.1rem)] leading-none text-[#FF8A38]">
                of darkness&rdquo;
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-end gap-5 font-serif text-[clamp(1.35rem,1.95vw,1.9rem)]">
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
              &ldquo;Passed Down&rdquo; uses tight enjambed couplets where sentences spill straight across the stanza breaks (&ldquo;patches / of darkness&rdquo;, &ldquo;double-helix / of a body&rdquo;). The form mimics how colonial history bleeds across generations without pausing. A quiet temporal shift from present detachment (&ldquo;Sometimes I forget&rdquo;) back to childhood (&ldquo;When I was younger&rdquo;) leaves the speaker with calm self-awareness toward an inheritance he can rethink even if he can never erase it.
            </p>

            <Glass
              interactive
              role="button"
              tabIndex={0}
              aria-label="Open Evidence Key: Active Agency vs. Inescapable Permanence Through Form"
              onClick={() => onOpenEvidence?.("form")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenEvidence?.("form");
                }
              }}
              style={
                {
                  borderRadius: 20,
                  padding: "20px 24px",
                  "--lg-glass": "rgb(255 246 232 / 0.15)",
                  "--lg-glass-bend": 1.55,
                  "--lg-glass-depth": 0.42,
                  "--lg-glass-zoom": 1.06,
                  "--lg-glass-dispersion": 0.45,
                  "--lg-rim-shine": 1,
                } as CSSProperties
              }
              className="ch9-compare group w-full cursor-pointer text-right"
            >
              <p className="flex items-start justify-end gap-3 text-pretty font-serif font-normal text-lg sm:text-xl leading-[1.52] text-[#F3CE7A]">
                <span
                  className="mt-1 shrink-0 text-sm text-[#FF8A38]/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF8A38]"
                  aria-hidden="true"
                >
                  ↗
                </span>
                <span>
                  Broken spacing and anaphora in &ldquo;a lineage&rdquo; push toward outward resistance, while the spilling couplets of &ldquo;Passed Down&rdquo; end in corporeal permanence.
                </span>
              </p>
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}
