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
          width: "2.15rem",
          ease: "none",
          duration: 0.72,
        },
        0
      );

      // Moment 1
      tl.to(".poem-base-seg", { opacity: 0.72, duration: 0.1 }, 0.08)
        .to(".poem-hl-1", { color: "#FF8C3A", opacity: 1, duration: 0.1 }, 0.08)
        .to(".poem-hl-2", { opacity: 0.72, duration: 0.1 }, 0.08)
        .to(".poem-hl-3", { opacity: 0.72, duration: 0.1 }, 0.08);

      // Moment 2
      tl.to(".poem-hl-1", { color: "#F3CE7A", opacity: 0.88, duration: 0.1 }, 0.34)
        .to(".poem-hl-2", { color: "#FF8C3A", opacity: 1, duration: 0.1 }, 0.34);

      // Moment 3
      tl.to(".poem-hl-2", { color: "#F3CE7A", opacity: 0.88, duration: 0.1 }, 0.56)
        .to(".poem-hl-3", { color: "#FF8C3A", opacity: 1, duration: 0.1 }, 0.56);

      // Fade the open-book poem spread smoothly as the 3D book closes and spins out (0.76 -> 0.94)
      tl.to(".poems-spread", { autoAlpha: 0, scale: 0.96, duration: 0.18, ease: "power2.in" }, 0.76);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-poems"
      ref={sectionRef}
      className="relative z-10 min-h-[240vh]"
      aria-label="Chapter III: Living Poetic Anatomy"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-center px-6 py-8 sm:px-12 lg:px-16">
        {/* Twin Liquid Glass open-book pages aligned over the 3D Counting Descent spread */}
        <div className="poems-spread mx-auto grid w-full max-w-[1460px] grid-cols-1 gap-6 lg:grid-cols-[1.16fr_0.94fr] lg:gap-10 items-stretch">
          {/* Left Page: "a lineage" (p. 24) */}
          <div className="liquid-glass-page px-7 py-7 sm:px-10 sm:py-9">
            <div className="relative z-10 mb-5 flex items-baseline justify-between border-b border-[#F3CE7A]/22 pb-3">
              <h2 className="font-serif italic font-semibold text-3xl sm:text-4xl text-[#FFFFFF]">
                a lineage
              </h2>
              <span className="font-serif text-base text-[#F3CE7A]">p. 24</span>
            </div>

            <div className="relative z-10 space-y-1.5 font-serif font-normal text-[clamp(1.04rem,1.34vw,1.42rem)] leading-[1.48] text-[#FAF6EE]">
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
                            className="caesura-gap inline-block w-[1.15rem] align-baseline"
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

          {/* Right Page: "Passed Down" (p. 36) */}
          <div className="liquid-glass-page px-7 py-7 sm:px-10 sm:py-9">
            <div className="relative z-10 mb-5 flex items-baseline justify-between border-b border-[#F3CE7A]/22 pb-3">
              <h2 className="font-serif italic font-semibold text-3xl sm:text-4xl text-[#FFFFFF]">
                Passed Down
              </h2>
              <span className="font-serif text-base text-[#F3CE7A]">p. 36</span>
            </div>

            <div className="relative z-10 space-y-4 font-serif font-normal text-[clamp(1.08rem,1.38vw,1.48rem)] leading-[1.44] text-[#FAF6EE]">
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
    </section>
  );
}
