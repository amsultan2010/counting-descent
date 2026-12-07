"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ShamePassedDownScene() {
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
            scrollStore.s5 = self.progress;
            if (self.isActive) {
              setActiveChapter(5);
            }
          },
        },
      });

      tl.fromTo(
        ".heirloom-word",
        { color: "#F3CE7A" },
        { color: "#FF8A38", duration: 0.45, ease: "none" },
        0.2
      );
      tl.fromTo(
        ".ch5-compare",
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.28, ease: "power2.out" },
        0.48
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[180vh]"
      aria-label="Chapter V: Inherited Shame in Passed Down"
    >
      {/* Right-aligned wider editorial column matching its RIGHT placement */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="flex w-full max-w-[44rem] flex-col items-end space-y-8 text-right lg:w-[49%] lg:border-l lg:border-[#F3CE7A]/22 lg:pl-12">
            <blockquote className="text-balance font-serif font-normal tracking-[-0.015em] leading-[1.15] text-[clamp(2.2rem,3.5vw,3.6rem)] text-[#FFFFFF]">
              &ldquo;ashamed of my mother for the{" "}
              <span className="heirloom-word font-medium text-[#F3CE7A]">heirloom</span> of her
              cheeks&rdquo;
            </blockquote>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              Calling freckles an &ldquo;heirloom&rdquo; turns a word meant for pride into an ironic marker of unwanted colonial shame.
            </p>

            <p className="ch5-compare w-full border-t border-[#F3CE7A]/28 pt-6 text-pretty font-serif font-normal text-xl sm:text-2xl leading-[1.48] text-[#F3CE7A]">
              External weapon to untangle vs. intimate physical gift that cannot be refused.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
