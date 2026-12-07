"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DISENTANGLE_CHARS = "disentangle".split("");

export default function ShameLineageScene() {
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
          scrub: true,
          onUpdate: (self) => {
            scrollStore.s4 = self.progress;
            if (self.isActive) {
              setActiveChapter(4);
            }
          },
        },
      });

      gsap.set(".ch4-analysis", { autoAlpha: 0, y: 18 });

      tl.to(".ch4-hook", { autoAlpha: 0, y: -18, duration: 0.14, ease: "power2.in" }, 0.2);
      tl.to(".ch4-analysis", { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.36);

      tl.to(".disentangle-word", { letterSpacing: "0.14em", duration: 0.45, ease: "none" }, 0.4);
      tl.to(
        ".disentangle-char",
        { y: (i: number) => (i % 2 === 0 ? -5 : 5), duration: 0.45, ease: "none" },
        0.4
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-[195vh]"
      aria-label="Chapter IV: Inherited Shame in a lineage"
    >
      {/* Left-aligned wider editorial column (zero orphan wraps, lighter weight 400/500, no random italics) */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center">
          <div className="ch4-hook absolute left-0 top-1/2 w-full max-w-[44rem] -translate-y-1/2 text-left lg:w-[49%] lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12">
            <h2 className="text-balance font-serif font-normal tracking-[-0.02em] leading-[1.08] text-[clamp(2.5rem,4.1vw,4.2rem)] text-[#FFFFFF]">
              Caught between honoring family and resenting what they leave behind.
            </h2>
          </div>

          <div className="ch4-analysis absolute left-0 top-1/2 w-full max-w-[44rem] -translate-y-1/2 space-y-7 text-left lg:w-[49%] lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12">
            <p className="text-pretty font-serif font-normal text-xl sm:text-2xl text-[#F3CE7A]">
              &ldquo;the gun left his hand / but i don&apos;t think it ever left him&rdquo;
            </p>

            <blockquote className="text-balance font-serif font-normal tracking-[-0.015em] leading-[1.16] text-[clamp(2rem,3.1vw,3.25rem)] text-[#FFFFFF]">
              &ldquo;i am trying to{" "}
              <span className="disentangle-word inline-block font-medium text-[#FF8A38]">
                {DISENTANGLE_CHARS.map((ch, idx) => (
                  <span key={idx} className="disentangle-char inline-block">
                    {ch}
                  </span>
                ))}
              </span>{" "}
              my name from my grandfather&apos;s gun&rdquo;
            </blockquote>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              You cannot simply drop a gun; you must disentangle from it, showing an identity knotted inside inherited violence.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
