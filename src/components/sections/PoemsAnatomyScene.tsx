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
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-poems"
      ref={sectionRef}
      className="relative z-10 flex min-h-[155vh] w-full items-center"
      aria-label="Chapter III: Primary Texts"
    >
      {/* Seamless atmospheric dark scrim fading smoothly at top and bottom over the 3D book */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(5, 5, 5, 0) 0%, rgba(5, 5, 5, 0.86) 14%, rgba(5, 5, 5, 0.86) 84%, rgba(5, 5, 5, 0) 100%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1620px] px-6 py-20 sm:px-12 sm:pr-20 lg:px-16 lg:py-24 lg:pr-24">
        <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-[1.28fr_1fr] lg:gap-0">
          {/* Left column: "a lineage" (p. 24) */}
          <article className="lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <header className="mb-6 flex items-baseline gap-4">
              <h2 className="font-serif text-[clamp(2rem,2.8vw,3rem)] font-normal tracking-[-0.015em] text-[#FFFFFF]">
                a lineage
              </h2>
              <span className="font-serif text-base sm:text-lg text-[#F3CE7A]/85">p. 24</span>
            </header>
            <div className="mb-7 h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <div className="space-y-3.5 sm:space-y-4 font-serif text-[clamp(1.12rem,1.38vw,1.56rem)] font-normal leading-[1.54] text-[#FAF6EE]">
              {A_LINEAGE_LINES.map((line, i) => (
                <p key={i} className="xl:whitespace-nowrap">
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
                          className="inline-block w-6 sm:w-8 lg:w-10"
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
          <article className="lg:pl-12">
            <header className="mb-6 flex items-baseline gap-4">
              <h2 className="font-serif text-[clamp(2rem,2.8vw,3rem)] font-normal tracking-[-0.015em] text-[#FFFFFF]">
                Passed Down
              </h2>
              <span className="font-serif text-base sm:text-lg text-[#F3CE7A]/85">p. 36</span>
            </header>
            <div className="mb-7 h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <div className="space-y-5 sm:space-y-6 font-serif text-[clamp(1.24rem,1.52vw,1.72rem)] font-normal leading-[1.44] text-[#FAF6EE]">
              {PASSED_DOWN_COUPLETS.map((couplet, i) => (
                <div key={i} className="space-y-1">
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
    </section>
  );
}
