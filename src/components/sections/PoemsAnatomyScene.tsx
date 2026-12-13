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
        onLeave: () => {
          scrollStore.s3 = 1;
        },
        onLeaveBack: () => {
          scrollStore.s3 = 0;
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-poems"
      ref={sectionRef}
      className="relative z-10 min-h-[160vh]"
      aria-label="Chapter III: Primary Texts"
    >
      <div className="sticky top-0 flex min-h-screen w-full items-center justify-center px-6 py-20 sm:px-12 lg:px-16">
        <div className="stage-scrim-editorial mx-auto w-full max-w-[1400px] border-y border-[rgba(212,175,55,0.28)] px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(212,175,55,0.28)] pb-4">
            <p className="font-sans text-xs sm:text-[13px] font-semibold uppercase tracking-[0.2em] text-[#E6BE67]">
              Chapter III &middot; Primary Texts
            </p>
            <p className="font-sans text-xs sm:text-[13px] tracking-[0.08em] text-[#FAF6EE]/70">
              Clint Smith, <span className="font-serif italic text-[#FAF6EE]/90">Counting Descent</span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-[rgba(212,175,55,0.28)]">
            {/* Left Column: "a lineage" (p. 24) */}
            <article className="lg:pr-10">
              <header className="mb-5 flex items-baseline justify-between border-b border-[rgba(212,175,55,0.22)] pb-2.5">
                <h2 className="font-serif text-2xl sm:text-[26px] font-normal italic text-[#F3CE7A]">
                  &ldquo;a lineage&rdquo;
                </h2>
                <span className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-[#FAF6EE]/68">
                  p. 24 &middot; All lowercase, medial caesuras
                </span>
              </header>

              <div className="space-y-2 font-serif text-[17px] xl:text-[18.5px] font-normal leading-[1.68] text-[#FAF6EE]">
                {A_LINEAGE_LINES.map((line, lineIdx) => (
                  <p key={lineIdx} className="whitespace-normal">
                    {line.segments.map((seg, segIdx) => (
                      <span key={segIdx}>
                        {seg.text}
                        {seg.caesuraAfter && (
                          <span
                            className="inline-block w-5 sm:w-7 xl:w-8"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    ))}
                  </p>
                ))}
              </div>
            </article>

            {/* Right Column: "Passed Down" (p. 36) */}
            <article className="border-t border-[rgba(212,175,55,0.28)] pt-8 lg:border-t-0 lg:pl-10 lg:pt-0">
              <header className="mb-5 flex items-baseline justify-between border-b border-[rgba(212,175,55,0.22)] pb-2.5">
                <h2 className="font-serif text-2xl sm:text-[26px] font-normal italic text-[#F3CE7A]">
                  &ldquo;Passed Down&rdquo;
                </h2>
                <span className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-[#FAF6EE]/68">
                  p. 36 &middot; Six unrhymed couplets
                </span>
              </header>

              <div className="space-y-4 font-serif text-[17px] xl:text-[18.5px] font-normal leading-[1.52] text-[#FAF6EE]">
                {PASSED_DOWN_COUPLETS.map((couplet, idx) => (
                  <div key={idx}>
                    <p>{couplet.lines[0]}</p>
                    <p>{couplet.lines[1]}</p>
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
