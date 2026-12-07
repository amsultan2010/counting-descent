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

      // Scrub each word smoothly from 0.18 opacity to 1
      tl.fromTo(
        ".thesis-word",
        { opacity: 0.18 },
        {
          opacity: 1,
          stagger: 0.045,
          duration: 0.25,
          ease: "none",
        },
        0
      );

      // Gently reveal the two minimal anchors below
      tl.fromTo(
        ".thesis-anchors",
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" },
        0.55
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
      <div className="sticky top-0 flex h-screen w-full items-center justify-center px-8 sm:px-14 lg:px-24">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
          <p className="mb-10 font-sans text-[11px] uppercase tracking-[0.26em] text-[#D4A853]/85">
            Chapter II &middot; Two Sites of Inheritance
          </p>

          <blockquote className="font-serif font-light tracking-[-0.02em] leading-[1.24] text-[clamp(1.75rem,3.2vw,3.2rem)] text-[#F4EFE6]">
            &ldquo;
            {THESIS_WORDS.map((item, idx) => {
              const colorClass =
                item.tone === "orange"
                  ? "text-[#FF7F2A] italic"
                  : item.tone === "gold"
                    ? "text-[#D4A853] italic"
                    : "text-[#F4EFE6]";
              return (
                <span key={idx} className={`thesis-word inline-block opacity-[0.18] ${colorClass}`}>
                  {item.word}
                  {idx < THESIS_WORDS.length - 1 ? "\u00A0" : ""}
                </span>
              );
            })}
            &rdquo;
          </blockquote>

          {/* Two clean minimal anchors separated by a thin vertical gold line */}
          <div className="thesis-anchors mt-16 grid w-full max-w-3xl grid-cols-[1fr_1px_1fr] items-center gap-8 sm:gap-12">
            <div className="text-right">
              <p className="font-serif italic text-[clamp(1.3rem,1.9vw,1.75rem)] text-[#F4EFE6]">
                &ldquo;a lineage&rdquo;{" "}
                <span className="not-italic font-sans text-xs tracking-[0.14em] text-[#D4A853]/80">
                  (p. 24)
                </span>
              </p>
              <p className="mt-2 font-sans text-xs tracking-[0.16em] uppercase text-[#F4EFE6]/62">
                External &middot; Political &middot; Active Struggle
              </p>
            </div>

            <div className="h-14 w-[1px] bg-[#D4A853]/45" aria-hidden="true" />

            <div className="text-left">
              <p className="font-serif italic text-[clamp(1.3rem,1.9vw,1.75rem)] text-[#F4EFE6]">
                &ldquo;Passed Down&rdquo;{" "}
                <span className="not-italic font-sans text-xs tracking-[0.14em] text-[#D4A853]/80">
                  (p. 36)
                </span>
              </p>
              <p className="mt-2 font-sans text-xs tracking-[0.16em] uppercase text-[#F4EFE6]/62">
                Internal &middot; Bodily &middot; Quiet Permanence
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
