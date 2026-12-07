"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DISENTANGLE_CHARS = "disentangle".split("");

export default function CoreIdeaOneScene() {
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
          scrub: 0.55,
          onUpdate: (self) => {
            scrollStore.s4 = self.progress;
            if (self.isActive) {
              setActiveChapter(4);
            }
          },
        },
      });

      gsap.set([".c1-beat-2", ".c1-beat-3"], { autoAlpha: 0, y: 24 });

      // Beat 1 exits cleanly before Beat 2 enters (zero overlap)
      tl.to(".c1-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);

      // Beat 2 enters
      tl.to(".c1-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      // Scrub the letters of "disentangle" apart horizontally + slight alternating vertical drift
      tl.to(
        ".disentangle-word",
        {
          letterSpacing: "0.2em",
          duration: 0.24,
          ease: "none",
        },
        0.35
      );
      tl.to(
        ".disentangle-char",
        {
          y: (i: number) => (i % 2 === 0 ? -7 : 7),
          duration: 0.24,
          ease: "none",
        },
        0.35
      );

      // Beat 2 exits completely before Beat 3 enters
      tl.to(".c1-beat-2", { autoAlpha: 0, y: -24, duration: 0.09, ease: "power2.in" }, 0.6);

      // Beat 3 enters
      tl.to(".c1-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);

      // "heirloom" shimmers gold then shifts to burnt orange to signal irony
      tl.fromTo(
        ".heirloom-word",
        { color: "#F3CE7A" },
        { color: "#FF8A38", duration: 0.16, ease: "none" },
        0.79
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-core-1"
      ref={sectionRef}
      className="relative z-10 min-h-[260vh]"
      aria-label="Chapter IV: Inherited Shame"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        <div className="h-4" />

        {/* Center stage beats (cross-fading cleanly in place over the 3D Rifle & threads) */}
        <div className="text-scrim relative mx-auto flex w-full max-w-6xl flex-1 items-center justify-center">
          {/* Beat 1: Intro Hook */}
          <div className="c1-beat-1 absolute inset-0 flex flex-col items-center justify-center text-center">
            <h2 className="max-w-5xl font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(3rem,6vw,6rem)] text-[#FFFFFF]">
              Caught between honoring family and resenting what they leave behind.
            </h2>
          </div>

          {/* Beat 2: "a lineage" */}
          <div className="c1-beat-2 absolute inset-0 flex flex-col items-center justify-center gap-12 text-center">
            <blockquote className="max-w-5xl font-serif font-medium tracking-[-0.02em] leading-[1.12] text-[clamp(2.4rem,4.7vw,4.8rem)] text-[#FFFFFF]">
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

            <p className="max-w-3xl font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
              You cannot simply drop a gun; you must disentangle from it, showing an identity knotted inside inherited violence.
            </p>
          </div>

          {/* Beat 3: "Passed Down" */}
          <div className="c1-beat-3 absolute inset-0 flex flex-col items-center justify-center gap-12 text-center">
            <blockquote className="max-w-5xl font-serif font-medium tracking-[-0.02em] leading-[1.12] text-[clamp(2.5rem,4.9vw,5rem)] text-[#FFFFFF]">
              &ldquo;ashamed of my mother for the{" "}
              <span className="heirloom-word italic font-bold text-[#F3CE7A]">heirloom</span> of
              her cheeks&rdquo;
            </blockquote>

            <p className="max-w-3xl font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
              Calling freckles an &ldquo;heirloom&rdquo; turns a word meant for pride into an ironic marker of unwanted colonial shame.
            </p>
          </div>
        </div>

        {/* Bottom Comparative Hairline (gold) */}
        <div className="text-scrim mx-auto w-full max-w-[1480px] border-t border-[#F3CE7A]/40 pt-4">
          <p className="font-serif italic font-medium text-xl sm:text-2xl text-[#F3CE7A]">
            External weapon to untangle vs. intimate physical gift that cannot be refused.
          </p>
        </div>
      </div>
    </section>
  );
}
