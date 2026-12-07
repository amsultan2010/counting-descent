"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function FormLineageScene() {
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
          scrub: 1.0,
          onUpdate: (self) => {
            scrollStore.s8 = self.progress;
            if (self.isActive) {
              setActiveChapter(8);
            }
          },
        },
      });

      gsap.set(".ch8-analysis", { autoAlpha: 0, y: 20 });

      tl.to(".ch8-hook", { autoAlpha: 0, y: -20, duration: 0.14, ease: "power2.in" }, 0.22);
      tl.to(".ch8-analysis", { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.38);

      // Expand internal caesuras and reveal soft golden anaphora echoes
      tl.to(".ch8-caesura", { width: "3.4rem", duration: 0.38, ease: "none" }, 0.45);
      tl.fromTo(
        ".ch8-anaphora-echo",
        { opacity: 0, y: 10 },
        { opacity: 0.15, y: 0, stagger: 0.08, duration: 0.28, ease: "none" },
        0.45
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-form-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-[240vh]"
      aria-label="Chapter VIII: Poetic Form and Agency in a lineage"
    >
      {/* Strictly LEFT 43% pure obsidian room — RIGHT 57% holds the 3D Rifle settling calmly to horizontal rest */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="text-scrim relative mx-auto flex h-full w-full max-w-[1520px] items-center">
          {/* Hook Beat */}
          <div className="ch8-hook absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 lg:w-[42%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <h2 className="font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.7rem,4.5vw,4.6rem)] text-[#FFFFFF]">
              Structure shapes what can be reclaimed, and what remains.
            </h2>
          </div>

          {/* Lowercase, Wide Caesuras & Anaphora */}
          <div className="ch8-analysis absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-8 lg:w-[42%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <div className="relative py-4">
              <div
                className="pointer-events-none absolute inset-0 flex flex-col justify-between select-none"
                aria-hidden="true"
              >
                <span className="ch8-anaphora-echo font-serif italic font-semibold text-4xl text-[#F3CE7A] -translate-y-4">
                  i am trying
                </span>
                <span className="ch8-anaphora-echo font-serif italic font-semibold text-4xl text-[#F3CE7A] translate-y-4">
                  i am trying
                </span>
              </div>

              <blockquote className="relative z-10 font-serif font-medium tracking-[-0.015em] leading-[1.3] text-[clamp(1.95rem,3.1vw,3.2rem)] text-[#FFFFFF]">
                &ldquo;<span className="italic font-bold text-[#FF8A38]">i am trying</span> to pick
                it up
                <span className="ch8-caesura inline-block w-5 align-baseline">{" "}</span>
                off the carpet and place it
                <span className="ch8-caesura inline-block w-5 align-baseline">{" "}</span>
                back where it belongs&rdquo;
              </blockquote>
            </div>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Fractured spacing mirrors broken memory, yet repeated &ldquo;i am trying&rdquo; asserts active agency to confront and reposition the burden.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
