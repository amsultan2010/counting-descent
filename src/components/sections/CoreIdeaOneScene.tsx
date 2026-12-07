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
          letterSpacing: "0.18em",
          duration: 0.24,
          ease: "none",
        },
        0.35
      );
      tl.to(
        ".disentangle-char",
        {
          y: (i: number) => (i % 2 === 0 ? -6 : 6),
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
      {/* Asymmetric Left-Anchored Editorial Stage — leaving RIGHT 52% completely open for the Hero 3D Rifle & Threads */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-6 py-10 sm:px-12 lg:px-16">
        <div className="h-4" />

        <div className="relative mx-auto flex w-full max-w-[1520px] flex-1 items-center">
          {/* Beat 1: Left-aligned bold hook */}
          <div className="c1-beat-1 absolute left-0 top-1/2 w-full max-w-2xl -translate-y-1/2">
            <div className="liquid-glass px-8 py-10 sm:px-11 sm:py-12">
              <h2 className="relative z-10 font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.6rem,4.6vw,4.7rem)] text-[#FFFFFF]">
                Caught between honoring family and resenting what they leave behind.
              </h2>
            </div>
          </div>

          {/* Beat 2: Left-aligned Liquid Glass panel for "a lineage" */}
          <div className="c1-beat-2 absolute left-0 top-1/2 w-full max-w-2xl -translate-y-1/2">
            <div className="liquid-glass px-8 py-10 sm:px-11 sm:py-12 space-y-7">
              <blockquote className="relative z-10 font-serif font-medium tracking-[-0.02em] leading-[1.12] text-[clamp(2.1rem,3.6vw,3.7rem)] text-[#FFFFFF]">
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

              <p className="relative z-10 border-t border-[#F3CE7A]/25 pt-5 font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
                You cannot simply drop a gun; you must disentangle from it, showing an identity knotted inside inherited violence.
              </p>
            </div>
          </div>

          {/* Beat 3: Left-aligned Liquid Glass panel for "Passed Down" */}
          <div className="c1-beat-3 absolute left-0 top-1/2 w-full max-w-2xl -translate-y-1/2">
            <div className="liquid-glass px-8 py-10 sm:px-11 sm:py-12 space-y-7">
              <blockquote className="relative z-10 font-serif font-medium tracking-[-0.02em] leading-[1.12] text-[clamp(2.2rem,3.8vw,3.9rem)] text-[#FFFFFF]">
                &ldquo;ashamed of my mother for the{" "}
                <span className="heirloom-word italic font-bold text-[#F3CE7A]">heirloom</span> of
                her cheeks&rdquo;
              </blockquote>

              <p className="relative z-10 border-t border-[#F3CE7A]/25 pt-5 font-serif text-xl sm:text-2xl font-normal leading-relaxed text-[#FAF6EE]">
                Calling freckles an &ldquo;heirloom&rdquo; turns a word meant for pride into an ironic marker of unwanted colonial shame.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Comparative Hairline */}
        <div className="text-scrim mx-auto w-full max-w-[1520px] border-t border-[#F3CE7A]/35 pt-4">
          <p className="font-serif italic font-medium text-xl sm:text-2xl text-[#F3CE7A]">
            External weapon to untangle vs. intimate physical gift that cannot be refused.
          </p>
        </div>
      </div>
    </section>
  );
}
