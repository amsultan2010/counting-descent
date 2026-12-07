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
          scrub: 1.0,
          onUpdate: (self) => {
            scrollStore.s4 = self.progress;
            if (self.isActive) {
              setActiveChapter(4);
            }
          },
        },
      });

      gsap.set([".c1-beat-2", ".c1-beat-3"], { autoAlpha: 0, y: 24 });

      // Strictly sequential beats with zero overlap
      tl.to(".c1-beat-1", { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.18);
      tl.to(".c1-beat-2", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.3);

      tl.to(".disentangle-word", { letterSpacing: "0.18em", duration: 0.24, ease: "none" }, 0.35);
      tl.to(
        ".disentangle-char",
        { y: (i: number) => (i % 2 === 0 ? -6 : 6), duration: 0.24, ease: "none" },
        0.35
      );

      tl.to(".c1-beat-2", { autoAlpha: 0, y: -24, duration: 0.09, ease: "power2.in" }, 0.6);
      tl.to(".c1-beat-3", { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" }, 0.71);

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
      className="relative z-10 min-h-[300vh]"
      aria-label="Chapter IV: Inherited Shame"
    >
      {/* Card-free pure split stage: LEFT 46% is clean obsidian editorial space; RIGHT 54% is unobstructed 3D Rifle + Threads */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between px-8 py-12 sm:px-14 lg:px-20">
        <div className="h-4" />

        <div className="text-scrim relative mx-auto flex w-full max-w-[1520px] flex-1 items-center">
          {/* Beat 1 */}
          <div className="c1-beat-1 absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 lg:max-w-[44%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <h2 className="font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.8rem,4.8vw,4.9rem)] text-[#FFFFFF]">
              Caught between honoring family and resenting what they leave behind.
            </h2>
          </div>

          {/* Beat 2: "a lineage" */}
          <div className="c1-beat-2 absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-8 lg:max-w-[44%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <blockquote className="font-serif font-medium tracking-[-0.02em] leading-[1.12] text-[clamp(2.2rem,3.6vw,3.7rem)] text-[#FFFFFF]">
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

          {/* Beat 3: "Passed Down" */}
          <div className="c1-beat-3 absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-8 lg:max-w-[44%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <blockquote className="font-serif font-medium tracking-[-0.02em] leading-[1.12] text-[clamp(2.3rem,3.8vw,3.9rem)] text-[#FFFFFF]">
              &ldquo;ashamed of my mother for the{" "}
              <span className="heirloom-word italic font-bold text-[#F3CE7A]">heirloom</span> of
              her cheeks&rdquo;
            </blockquote>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Calling freckles an &ldquo;heirloom&rdquo; turns a word meant for pride into an ironic marker of unwanted colonial shame.
            </p>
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
