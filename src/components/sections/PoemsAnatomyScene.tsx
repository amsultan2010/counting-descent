"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { A_LINEAGE_LINES, PASSED_DOWN_COUPLETS } from "@/data/content";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function PoemsAnatomyScene() {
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
          scrollStore.s3 = self.progress;
          if (self.isActive) {
            setActiveChapter(3);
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

      tl.to(".ch3-stage", { autoAlpha: 0, y: -12, duration: 0.22, ease: "power2.in" }, 0.76);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-poems"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label="Chapter III: Primary Texts"
    >
      <div className="ch3-stage sticky top-0 flex h-screen w-full items-center">
        {/* Subtle atmospheric dark scrim so both full poems stay crisp over the 3D book */}
        <div
          className="pointer-events-none absolute inset-0 backdrop-blur-[3px]"
          style={{
            background:
              "radial-gradient(ellipse 92% 86% at 50% 50%, rgba(5, 5, 5, 0.86) 0%, rgba(5, 5, 5, 0.76) 66%, rgba(5, 5, 5, 0.48) 100%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1480px] px-6 pt-16 pb-8 sm:px-12 sm:pr-20 lg:px-16 lg:pr-24">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.22fr_1fr] lg:gap-0">
            {/* Left column: "a lineage" (p. 24) */}
            <article className="lg:border-r lg:border-[#F3CE7A]/25 lg:pr-10">
              <header className="mb-5 flex items-baseline gap-3.5">
                <h2 className="font-serif text-[clamp(1.75rem,2.4vw,2.5rem)] font-normal tracking-[-0.015em] text-[#FFFFFF]">
                  a lineage
                </h2>
                <span className="font-serif text-sm sm:text-base text-[#F3CE7A]/80">p. 24</span>
              </header>
              <div className="mb-6 h-[1px] w-14 bg-[#FF8A38]" aria-hidden="true" />

              <div className="space-y-2.5 sm:space-y-3 font-serif text-[clamp(0.92rem,1.16vw,1.34rem)] font-normal leading-[1.52] text-[#FAF6EE]">
                {A_LINEAGE_LINES.map((line, i) => (
                  <p key={i} className="lg:whitespace-nowrap">
                    {line.segments.map((seg, j) => (
                      <span key={j}>
                        <span
                          className={
                            seg.highlightGroup
                              ? "font-medium text-[#F3CE7A]"
                              : "text-[#FAF6EE]"
                          }
                        >
                          {seg.text}
                        </span>
                        {seg.caesuraAfter && (
                          <span
                            className="inline-block w-5 sm:w-7 lg:w-9"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    ))}
                  </p>
                ))}
              </div>
            </article>

            {/* Right column: "Passed Down" (p. 36) */}
            <article className="lg:pl-10">
              <header className="mb-5 flex items-baseline gap-3.5">
                <h2 className="font-serif text-[clamp(1.75rem,2.4vw,2.5rem)] font-normal tracking-[-0.015em] text-[#FFFFFF]">
                  Passed Down
                </h2>
                <span className="font-serif text-sm sm:text-base text-[#F3CE7A]/80">p. 36</span>
              </header>
              <div className="mb-6 h-[1px] w-14 bg-[#F3CE7A]" aria-hidden="true" />

              <div className="space-y-4 sm:space-y-5 font-serif text-[clamp(1rem,1.26vw,1.46rem)] font-normal leading-[1.44] text-[#FAF6EE]">
                {PASSED_DOWN_COUPLETS.map((couplet, i) => (
                  <div key={i} className="space-y-0.5">
                    {couplet.lines.map((line, j) => (
                      <p key={j}>
                        {line.map((seg, k) => (
                          <span
                            key={k}
                            className={
                              seg.highlightGroup
                                ? "font-medium text-[#F3CE7A]"
                                : "text-[#FAF6EE]"
                            }
                          >
                            {seg.text}
                          </span>
                        ))}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
