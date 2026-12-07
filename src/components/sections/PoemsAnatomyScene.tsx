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

      // Moment 1: ignite group 1 in both poems while keeping non-highlighted lines comfortably legible
      tl.to(".poem-base-seg", { opacity: 0.56, duration: 0.12 }, 0.12)
        .to(".poem-hl-1", { color: "#FF7F2A", opacity: 1, duration: 0.12 }, 0.12)
        .to(".poem-hl-2", { opacity: 0.56, duration: 0.12 }, 0.12)
        .to(".poem-hl-3", { opacity: 0.56, duration: 0.12 }, 0.12);

      // Moment 2: transition spotlight to group 2
      tl.to(".poem-hl-1", { color: "#D4A853", opacity: 0.65, duration: 0.12 }, 0.44)
        .to(".poem-hl-2", { color: "#FF7F2A", opacity: 1, duration: 0.12 }, 0.44);

      // Moment 3: transition spotlight to group 3
      tl.to(".poem-hl-2", { color: "#D4A853", opacity: 0.65, duration: 0.12 }, 0.74)
        .to(".poem-hl-3", { color: "#FF7F2A", opacity: 1, duration: 0.12 }, 0.74);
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
      <div className="sticky top-0 flex h-screen w-full flex-col justify-center px-8 py-12 sm:px-14 lg:px-20">
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="mb-8 flex items-baseline justify-between border-b border-[#D4A853]/25 pb-4">
            <p className="font-sans text-[11px] uppercase tracking-[0.26em] text-[#D4A853]">
              Chapter III &middot; Living Poetic Anatomy
            </p>
            <p className="font-sans text-[11px] tracking-[0.12em] text-[#F4EFE6]/55">
              Counting Descent, Clint Smith
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.18fr_1px_0.92fr] lg:gap-12 items-start">
            {/* Left Column: "a lineage" (p. 24) */}
            <div>
              <div className="mb-5 flex items-baseline gap-3">
                <h2 className="font-serif italic text-3xl font-light text-[#F4EFE6]">
                  a lineage
                </h2>
                <span className="font-sans text-xs tracking-[0.14em] text-[#D4A853]/80">
                  p. 24
                </span>
              </div>

              <div className="space-y-[0.42rem] font-serif text-[clamp(0.95rem,1.22vw,1.24rem)] leading-[1.52] text-[#F4EFE6]/92">
                {A_LINEAGE_LINES.map((line, lineIdx) => (
                  <p key={lineIdx} className="whitespace-normal">
                    {line.segments.map((seg, segIdx) => {
                      const cls = seg.highlightGroup
                        ? `poem-hl-${seg.highlightGroup} transition-colors`
                        : "poem-base-seg";
                      return (
                        <span key={segIdx}>
                          <span className={cls}>{seg.text}</span>
                          {seg.caesuraAfter && (
                            <span
                              className="caesura-gap inline-block w-[1.35rem] align-baseline"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      );
                    })}
                  </p>
                ))}
              </div>
            </div>

            {/* Quiet vertical gold gallery divider */}
            <div className="hidden lg:block h-full min-h-[420px] w-[1px] bg-[#D4A853]/25" aria-hidden="true" />

            {/* Right Column: "Passed Down" (p. 36) */}
            <div>
              <div className="mb-5 flex items-baseline gap-3">
                <h2 className="font-serif italic text-3xl font-light text-[#F4EFE6]">
                  Passed Down
                </h2>
                <span className="font-sans text-xs tracking-[0.14em] text-[#D4A853]/80">
                  p. 36
                </span>
              </div>

              <div className="space-y-4 font-serif text-[clamp(0.98rem,1.26vw,1.28rem)] leading-[1.48] text-[#F4EFE6]/92">
                {PASSED_DOWN_COUPLETS.map((couplet, cIdx) => (
                  <div key={cIdx} className="space-y-0.5">
                    {couplet.lines.map((line, lIdx) => (
                      <p key={lIdx}>
                        {line.map((seg, sIdx) => {
                          const cls = seg.highlightGroup
                            ? `poem-hl-${seg.highlightGroup} transition-colors`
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
