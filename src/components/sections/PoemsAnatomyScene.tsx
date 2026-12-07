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

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
          onUpdate: (self) => {
            scrollStore.s3 = self.progress;
            if (self.isActive) {
              setActiveChapter(3);
            }
          },
        },
      });

      // Gently widen internal caesura gaps across "a lineage" as you scroll
      tl.to(
        ".caesura-gap",
        {
          width: "2.35rem",
          ease: "none",
          duration: 1,
        },
        0
      );

      // Moment 1: keep surrounding lines high-contrast (0.72) while active lines glow ember orange
      tl.to(".poem-base-seg", { opacity: 0.72, duration: 0.12 }, 0.12)
        .to(".poem-hl-1", { color: "#FF8C3A", opacity: 1, duration: 0.12 }, 0.12)
        .to(".poem-hl-2", { opacity: 0.72, duration: 0.12 }, 0.12)
        .to(".poem-hl-3", { opacity: 0.72, duration: 0.12 }, 0.12);

      // Moment 2: transition spotlight to group 2
      tl.to(".poem-hl-1", { color: "#F3CE7A", opacity: 0.85, duration: 0.12 }, 0.44)
        .to(".poem-hl-2", { color: "#FF8C3A", opacity: 1, duration: 0.12 }, 0.44);

      // Moment 3: transition spotlight to group 3
      tl.to(".poem-hl-2", { color: "#F3CE7A", opacity: 0.85, duration: 0.12 }, 0.74)
        .to(".poem-hl-3", { color: "#FF8C3A", opacity: 1, duration: 0.12 }, 0.74);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-poems"
      ref={sectionRef}
      className="relative z-10 min-h-[220vh]"
      aria-label="Chapter III: Living Poetic Anatomy"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-center px-8 py-10 sm:px-14 lg:px-20">
        <div className="text-scrim mx-auto w-full max-w-[1480px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.18fr_1px_0.92fr] lg:gap-14 items-start">
            {/* Left Column: "a lineage" (p. 24) */}
            <div>
              <div className="mb-6 flex items-baseline gap-4">
                <h2 className="font-serif italic font-semibold text-4xl sm:text-5xl text-[#FFFFFF]">
                  a lineage
                </h2>
                <span className="font-serif text-lg font-normal text-[#F3CE7A]">
                  p. 24
                </span>
              </div>

              <div className="space-y-2 font-serif font-normal text-[clamp(1.12rem,1.46vw,1.58rem)] leading-[1.48] text-[#FAF6EE]">
                {A_LINEAGE_LINES.map((line, lineIdx) => (
                  <p key={lineIdx} className="whitespace-normal">
                    {line.segments.map((seg, segIdx) => {
                      const cls = seg.highlightGroup
                        ? `poem-hl-${seg.highlightGroup} font-semibold transition-colors`
                        : "poem-base-seg";
                      return (
                        <span key={segIdx}>
                          <span className={cls}>{seg.text}</span>
                          {seg.caesuraAfter && (
                            <span
                              className="caesura-gap inline-block w-[1.25rem] align-baseline"
                              aria-hidden="true"
                            >
                              {" "}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </p>
                ))}
              </div>
            </div>

            {/* Quiet vertical gold gallery divider */}
            <div
              className="hidden lg:block h-full min-h-[480px] w-[1px] bg-[#F3CE7A]/35"
              aria-hidden="true"
            />

            {/* Right Column: "Passed Down" (p. 36) */}
            <div>
              <div className="mb-6 flex items-baseline gap-4">
                <h2 className="font-serif italic font-semibold text-4xl sm:text-5xl text-[#FFFFFF]">
                  Passed Down
                </h2>
                <span className="font-serif text-lg font-normal text-[#F3CE7A]">
                  p. 36
                </span>
              </div>

              <div className="space-y-5 font-serif font-normal text-[clamp(1.16rem,1.5vw,1.62rem)] leading-[1.44] text-[#FAF6EE]">
                {PASSED_DOWN_COUPLETS.map((couplet, cIdx) => (
                  <div key={cIdx} className="space-y-0.5">
                    {couplet.lines.map((line, lIdx) => (
                      <p key={lIdx}>
                        {line.map((seg, sIdx) => {
                          const cls = seg.highlightGroup
                            ? `poem-hl-${seg.highlightGroup} font-semibold transition-colors`
                            : "poem-base-seg";
                          return (
                            <span key={sIdx} className={cls}>
                              {seg.text}
                            </span>
                          );
                        })}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
