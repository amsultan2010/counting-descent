"use client";

import { useRef, type CSSProperties } from "react";
import { Glass } from "glisse";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface AllegoryLineageSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function AllegoryLineageScene({ onOpenEvidence }: AllegoryLineageSceneProps) {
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
          scrollStore.s6 = self.progress;
          if (self.isActive) {
            setActiveChapter(6);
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

      gsap.set(".ch6-analysis", { autoAlpha: 0, y: 18 });
      gsap.set(".ch6-carpets", { autoAlpha: 0, y: -12 });

      tl.to(".ch6-hook", { autoAlpha: 0, y: -18, duration: 0.14, ease: "power2.in" }, 0.2);
      tl.to(".ch6-analysis", { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.36);

      tl.to(".ch6-war", { opacity: 0.68, y: 4, duration: 0.2, ease: "none" }, 0.48);
      tl.to(".ch6-carpets", { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, 0.5);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-allegory-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-[280vh]"
      aria-label="Chapter VI: Political Allegory in a lineage"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center">
          <div className="ch6-hook absolute left-0 top-1/2 w-full max-w-[44rem] -translate-y-1/2 text-left lg:w-[49%] lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12">
            <h2 className="text-balance font-serif font-normal tracking-[-0.02em] leading-[1.08] text-[clamp(2.4rem,4vw,4.1rem)] text-[#FFFFFF]">
              Systemic racism leaves its mark on both public institutions and the human body.
            </h2>
          </div>

          <div className="ch6-analysis absolute left-0 top-1/2 w-full max-w-[44rem] -translate-y-1/2 space-y-6 text-left lg:w-[49%] lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12">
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
                Political Allegory &amp; Juxtaposition · &ldquo;a lineage&rdquo;
              </p>
            </Glass>

            <div className="flex flex-col items-start gap-3.5">
              <p className="ch6-war text-balance font-serif font-normal tracking-[-0.015em] leading-[1.12] text-[clamp(1.9rem,3vw,3.1rem)] text-[#FFFFFF]">
                &ldquo;fought a war for his country&rdquo;
              </p>
              <span className="h-6 w-[1px] bg-[#F3CE7A]/65" aria-hidden="true" />
              <p className="ch6-carpets text-balance font-serif font-medium tracking-[-0.015em] leading-[1.12] text-[clamp(2.05rem,3.3vw,3.4rem)] text-[#FF8A38]">
                &ldquo;cleaned carpets for white folks&rdquo;
              </p>
            </div>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              Smith sets up a sharp juxtaposition between the grandfather fighting &ldquo;a war for his country against a place he couldn&apos;t pronounce&rdquo; and coming straight home to clean &ldquo;carpets for white folks&rdquo;. That contrast works as a political allegory for a nation that uses Black men to fight its wars abroad while denying them equal dignity at home.
            </p>

            <Glass
              interactive
              role="button"
              tabIndex={0}
              aria-label="Open Evidence Key: Political Allegory vs. Corporeal Colonialism"
              onClick={() => onOpenEvidence?.("allegory")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenEvidence?.("allegory");
                }
              }}
              style={
                {
                  borderRadius: 20,
                  padding: "16px 22px",
                  "--lg-glass": "rgb(255 246 232 / 0.15)",
                  "--lg-glass-bend": 1.55,
                  "--lg-glass-depth": 0.42,
                  "--lg-glass-zoom": 1.06,
                  "--lg-glass-dispersion": 0.45,
                  "--lg-rim-shine": 1,
                } as CSSProperties
              }
              className="group w-full cursor-pointer text-left"
            >
              <p className="flex items-start justify-between gap-3 text-pretty font-serif font-normal text-lg sm:text-xl leading-[1.52] text-[#F3CE7A]">
                <span>
                  The present tense (&ldquo;still told i am picking up after white folks&rdquo;) proves that hierarchy never stayed in the past.
                </span>
                <span
                  className="mt-1 shrink-0 text-sm text-[#FF8A38]/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF8A38]"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </p>
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}
