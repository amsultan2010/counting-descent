"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { THESIS_WORDS } from "@/data/content";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ThesisScene() {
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
          scrub: 0.6,
          onUpdate: (self) => {
            scrollStore.s2 = self.progress;
            if (self.isActive) {
              setActiveChapter(2);
            }
          },
        },
      });

      tl.fromTo(
        ".thesis-word",
        { opacity: 0.34 },
        {
          opacity: 1,
          stagger: 0.045,
          duration: 0.25,
          ease: "none",
        },
        0
      );

      tl.fromTo(
        ".thesis-anchors",
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" },
        0.52
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-thesis"
      ref={sectionRef}
      className="relative z-10 min-h-[180vh]"
      aria-label="Chapter II: Overarching Thesis"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center px-6 sm:px-14 lg:px-20">
        {/* Optical Liquid Glass folio resting over the turning 3D pages inside Counting Descent */}
        <div className="liquid-glass mx-auto flex w-full max-w-5xl flex-col items-center px-8 py-12 text-center sm:px-14 sm:py-16">
          <blockquote className="relative z-10 font-serif font-normal tracking-[-0.02em] leading-[1.2] text-[clamp(2rem,3.4vw,3.45rem)] text-[#FFFFFF]">
            &ldquo;
            {THESIS_WORDS.map((item, idx) => {
              const colorClass =
                item.tone === "orange"
                  ? "text-[#FF8A38] italic font-bold"
                  : item.tone === "gold"
                    ? "text-[#F3CE7A] italic font-semibold"
                    : "text-[#FFFFFF] font-normal";
              return (
                <span key={idx} className={`thesis-word inline-block opacity-[0.34] ${colorClass}`}>
                  {item.word}
                  {idx < THESIS_WORDS.length - 1 ? "\u00A0" : ""}
                </span>
              );
            })}
            &rdquo;
          </blockquote>

          <div className="thesis-anchors relative z-10 mt-12 grid w-full max-w-3xl grid-cols-[1fr_1px_1fr] items-center gap-8 sm:gap-12 border-t border-[#F3CE7A]/25 pt-8">
            <div className="text-right">
              <p className="font-serif italic font-semibold text-[clamp(1.5rem,2.2vw,2.15rem)] text-[#FFFFFF]">
                &ldquo;a lineage&rdquo;{" "}
                <span className="not-italic font-normal text-lg text-[#F3CE7A]">
                  (p. 24)
                </span>
              </p>
              <p className="mt-1.5 font-serif text-base sm:text-lg font-medium text-[#FAF6EE]/90">
                External, Political, Active Struggle
              </p>
            </div>

            <div className="h-14 w-[1px] bg-[#F3CE7A]/50" aria-hidden="true" />

            <div className="text-left">
              <p className="font-serif italic font-semibold text-[clamp(1.5rem,2.2vw,2.15rem)] text-[#FFFFFF]">
                &ldquo;Passed Down&rdquo;{" "}
                <span className="not-italic font-normal text-lg text-[#F3CE7A]">
                  (p. 36)
                </span>
              </p>
              <p className="mt-1.5 font-serif text-base sm:text-lg font-medium text-[#FAF6EE]/90">
                Internal, Bodily, Quiet Permanence
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
