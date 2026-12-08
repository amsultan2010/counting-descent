"use client";

import { useRef, type CSSProperties } from "react";
import { Glass } from "glisse";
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

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          scrollStore.s8 = self.progress;
          if (self.isActive) {
            setActiveChapter(8);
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

      gsap.set(".ch8-analysis", { autoAlpha: 0, y: 18 });

      tl.to(".ch8-hook", { autoAlpha: 0, y: -18, duration: 0.14, ease: "power2.in" }, 0.2);
      tl.to(".ch8-analysis", { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.36);

      tl.fromTo(
        ".ch8-caesura-bar",
        { scaleX: 0.25, opacity: 0.25 },
        { scaleX: 1, opacity: 0.7, duration: 0.4, ease: "none" },
        0.42
      );
      tl.fromTo(
        ".ch8-anaphora-echo",
        { opacity: 0, y: 8 },
        { opacity: 0.13, y: 0, stagger: 0.08, duration: 0.28, ease: "none" },
        0.42
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-form-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-[280vh]"
      aria-label="Chapter VIII: Orthography, Caesura, and Anaphora in a lineage"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center">
          <div className="ch8-hook absolute left-0 top-1/2 w-full max-w-[44rem] -translate-y-1/2 text-left lg:w-[49%] lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12">
            <h2 className="text-balance font-serif font-normal tracking-[-0.02em] leading-[1.08] text-[clamp(2.4rem,4vw,4.1rem)] text-[#FFFFFF]">
              Poetic form decides which histories can be moved aside and which ones stay permanent.
            </h2>
          </div>

          <div className="ch8-analysis absolute left-0 top-1/2 w-full max-w-[44rem] -translate-y-1/2 space-y-6 text-left lg:w-[49%] lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12">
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
                Orthography, Caesura &amp; Anaphora · &ldquo;a lineage&rdquo;
              </p>
            </Glass>

            <div className="relative py-4">
              <div
                className="pointer-events-none absolute inset-0 flex flex-col justify-between select-none"
                aria-hidden="true"
              >
                <span className="ch8-anaphora-echo font-serif font-normal text-4xl text-[#F3CE7A] -translate-y-4">
                  i am trying
                </span>
                <span className="ch8-anaphora-echo font-serif font-normal text-4xl text-[#F3CE7A] translate-y-4">
                  i am trying
                </span>
              </div>

              <blockquote className="relative z-10 text-balance font-serif font-normal tracking-[-0.015em] leading-[1.32] text-[clamp(1.9rem,3vw,3.1rem)] text-[#FFFFFF]">
                &ldquo;<span className="font-medium text-[#FF8A38]">i am trying</span> to pick it up
                <span className="inline-flex w-10 items-center justify-center align-middle" aria-hidden="true">
                  <span className="ch8-caesura-bar block h-[1px] w-7 origin-center bg-[#F3CE7A]/60" />
                </span>
                off the carpet and place it
                <span className="inline-flex w-10 items-center justify-center align-middle" aria-hidden="true">
                  <span className="ch8-caesura-bar block h-[1px] w-7 origin-center bg-[#F3CE7A]/60" />
                </span>
                back where it belongs&rdquo;
              </blockquote>
            </div>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              &ldquo;a lineage&rdquo; runs in all lowercase with zero punctuation and wide internal caesuras breaking up every line. On the page, the orthography itself looks like a tangled, unfinished memory. At the end, the anaphora of &ldquo;i am trying&rdquo; (&ldquo;i am trying to pick it up off the carpet and place it back where it belongs&rdquo;) changes the energy. Repeating that phrase gives the speaker active agency, as if he can physically lift the family burden and put it where it belongs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
