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
          scrub: 1.0,
          onUpdate: (self) => {
            scrollStore.s4 = self.progress;
            if (self.isActive) {
              setActiveChapter(4);
            }
          },
        },
      });

      gsap.set(".ch4-analysis", { autoAlpha: 0, y: 20 });

      // Beat 1 lead-in transitions cleanly into the focused "a lineage" analysis
      tl.to(".ch4-hook", { autoAlpha: 0, y: -20, duration: 0.14, ease: "power2.in" }, 0.22);
      tl.to(".ch4-analysis", { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.38);

      // Kinetic "disentangle" scrub synchronized with the taut golden silk threads unwinding off the 3D Rifle
      tl.to(".disentangle-word", { letterSpacing: "0.14em", duration: 0.42, ease: "none" }, 0.42);
      tl.to(
        ".disentangle-char",
        { y: (i: number) => (i % 2 === 0 ? -5 : 5), duration: 0.42, ease: "none" },
        0.42
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-[240vh]"
      aria-label="Chapter IV: Inherited Shame in a lineage"
    >
      {/* Strictly LEFT 43% pure obsidian editorial room — RIGHT 57% belongs solely to the 3D Rifle + Silk Threads */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="text-scrim relative mx-auto flex h-full w-full max-w-[1520px] items-center">
          {/* Hook Beat */}
          <div className="ch4-hook absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 lg:w-[42%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <h2 className="font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.7rem,4.5vw,4.6rem)] text-[#FFFFFF]">
              Caught between honoring family and resenting what they leave behind.
            </h2>
          </div>

          {/* Focused "a lineage" Analysis */}
          <div className="ch4-analysis absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-7 lg:w-[42%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <p className="font-serif italic text-xl sm:text-2xl text-[#F3CE7A]">
              &ldquo;the gun left his hand / but i don&apos;t think it ever left him&rdquo;
            </p>

            <blockquote className="font-serif font-medium tracking-[-0.02em] leading-[1.12] text-[clamp(2.1rem,3.4vw,3.5rem)] text-[#FFFFFF]">
              &ldquo;i am trying to{" "}
              <span className="disentangle-word inline-block italic font-bold text-[#FF8A38]">
                {DISENTANGLE_CHARS.map((ch, idx) => (
                  <span key={idx} className="disentangle-char inline-block">
                    {ch}
                  </span>
                ))}
              </span>{" "}
              my name from my grandfather&apos;s gun&rdquo;
            </blockquote>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              You cannot simply drop a gun; you must disentangle from it, showing an identity knotted inside inherited violence.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
