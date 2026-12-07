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

      // Initial hidden state for Beat 2 & Beat 3
      gsap.set([".c1-beat-2", ".c1-beat-3"], { autoAlpha: 0, y: 26 });

      // Beat 1 holds, then fades out cleanly before Beat 2 enters (zero overlap)
      tl.to(".c1-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);

      // Beat 2 enters: "i am trying to disentangle my name from my grandfather's gun"
      tl.to(".c1-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      // Scrub the letters of "disentangle" apart horizontally + slight alternating vertical drift
      tl.to(
        ".disentangle-word",
        {
          letterSpacing: "0.22em",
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

      // Beat 3 enters: "ashamed of my mother for the heirloom of her cheeks"
      tl.to(".c1-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);

      // "heirloom" shimmers gold then shifts to burnt orange to signal irony
      tl.fromTo(
        ".heirloom-word",
        { color: "#D4A853" },
        { color: "#FF7F2A", duration: 0.16, ease: "none" },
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
      aria-label="Chapter IV: Core Idea I, Inherited Shame"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        {/* Top-left quiet gallery label */}
        <div className="mx-auto w-full max-w-[1440px]">
          <p className="font-sans text-[11px] uppercase tracking-[0.26em] text-[#D4A853]">
            Core Idea I &middot; Inherited Shame
          </p>
        </div>

        {/* Center stage beats (cross-fading cleanly in place above the 3D Rifle & threads) */}
        <div
          className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center"
          style={{ textShadow: "0 2px 28px rgba(5,5,5,0.95), 0 0 12px rgba(5,5,5,0.85)" }}
        >
          {/* Beat 1: Intro Hook */}
          <div className="c1-beat-1 absolute inset-0 flex flex-col items-center justify-center text-center">
            <h2 className="max-w-4xl font-serif font-light tracking-[-0.02em] leading-[1.08] text-[clamp(2.4rem,5.2vw,5.2rem)] text-[#F4EFE6]">
              Caught between honoring family and resenting what they leave behind.
            </h2>
          </div>

          {/* Beat 2: "a lineage" Repetition of Symbolism & Diction */}
          <div className="c1-beat-2 absolute inset-0 flex flex-col items-center justify-between py-12 text-center">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#F4EFE6]/62">
              &ldquo;a lineage&rdquo; &middot; Repetition of Symbolism &amp; Diction
            </p>

            <blockquote className="max-w-5xl font-serif font-light tracking-[-0.02em] leading-[1.15] text-[clamp(2rem,4.1vw,4.1rem)] text-[#F4EFE6]">
              &ldquo;i am trying to{" "}
              <span className="disentangle-word inline-block italic text-[#FF7F2A]">
                {DISENTANGLE_CHARS.map((ch, idx) => (
                  <span key={idx} className="disentangle-char inline-block">
                    {ch}
                  </span>
                ))}
              </span>{" "}
              my name from my grandfather&apos;s gun&rdquo;
            </blockquote>

            <p className="max-w-2xl font-sans text-sm font-light leading-relaxed text-[#F4EFE6]/78">
              You cannot simply drop a gun; you must disentangle from it, showing an identity knotted inside inherited violence.
            </p>
          </div>

          {/* Beat 3: "Passed Down" Irony & Symbolism */}
          <div className="c1-beat-3 absolute inset-0 flex flex-col items-center justify-between py-12 text-center">
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#F4EFE6]/62">
              &ldquo;Passed Down&rdquo; &middot; Irony &amp; Symbolism
            </p>

            <blockquote className="max-w-4xl font-serif font-light tracking-[-0.02em] leading-[1.15] text-[clamp(2.1rem,4.3vw,4.3rem)] text-[#F4EFE6]">
              &ldquo;ashamed of my mother for the{" "}
              <span className="heirloom-word italic text-[#D4A853]">heirloom</span> of her
              cheeks&rdquo;
            </blockquote>

            <p className="max-w-2xl font-sans text-sm font-light leading-relaxed text-[#F4EFE6]/78">
              Calling freckles an &ldquo;heirloom&rdquo; turns a word meant for pride into an ironic marker of unwanted colonial shame.
            </p>
          </div>
        </div>

        {/* Bottom Comparative Hairline (gold) */}
        <div className="mx-auto w-full max-w-[1440px] border-t border-[#D4A853]/35 pt-4">
          <p className="font-serif italic text-base sm:text-lg text-[#D4A853]/90">
            External weapon to untangle vs. intimate physical gift that cannot be refused.
          </p>
        </div>
      </div>
    </section>
  );
}
