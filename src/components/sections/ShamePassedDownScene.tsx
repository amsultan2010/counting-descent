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
          scrub: 1.0,
          onUpdate: (self) => {
            scrollStore.s5 = self.progress;
            if (self.isActive) {
              setActiveChapter(5);
            }
          },
        },
      });

      // "heirloom" shifts smoothly from champagne gold to burnt orange to signal irony
      tl.fromTo(
        ".heirloom-word",
        { color: "#F3CE7A" },
        { color: "#FF8A38", duration: 0.45, ease: "none" },
        0.25
      );
      tl.fromTo(
        ".ch5-compare",
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" },
        0.55
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[220vh]"
      aria-label="Chapter V: Inherited Shame in Passed Down"
    >
      {/* Strictly RIGHT 44% pure obsidian editorial room — LEFT 56% belongs solely to the 3D Gold Heirloom Locket */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="text-scrim relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="w-full max-w-xl space-y-8 lg:w-[44%] lg:border-l lg:border-[#F3CE7A]/25 lg:pl-12">
            <blockquote className="font-serif font-medium tracking-[-0.02em] leading-[1.12] text-[clamp(2.3rem,3.8vw,3.9rem)] text-[#FFFFFF]">
              &ldquo;ashamed of my mother for the{" "}
              <span className="heirloom-word italic font-bold text-[#F3CE7A]">heirloom</span> of
              her cheeks&rdquo;
            </blockquote>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Calling freckles an &ldquo;heirloom&rdquo; turns a word meant for pride into an ironic marker of unwanted colonial shame.
            </p>

            <p className="ch5-compare border-t border-[#F3CE7A]/30 pt-6 font-serif italic font-medium text-xl sm:text-2xl leading-[1.45] text-[#F3CE7A]">
              External weapon to untangle vs. intimate physical gift that cannot be refused.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
