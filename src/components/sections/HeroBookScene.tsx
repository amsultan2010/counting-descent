"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function HeroBookScene() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
          allowMotion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const reduceMotion = context.conditions?.reduceMotion ?? false;

          // Staggered line-mask entrance reveal on page load
          if (!reduceMotion) {
            const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });
            introTl
              .from(".hero-kicker", { autoAlpha: 0, y: 14, duration: 0.9 }, 0.15)
              .from(".hero-line", { yPercent: 108, duration: 1.15, stagger: 0.14 }, 0.25)
              .from(".hero-rule", { scaleX: 0, transformOrigin: "left center", duration: 0.8 }, 0.62)
              .from(".hero-pairing", { autoAlpha: 0, y: 14, duration: 0.9 }, 0.72)
              .from(".hero-credits", { autoAlpha: 0, duration: 0.9 }, 0.9);

            // Subtle elongating gold hairline cue at bottom center
            gsap.fromTo(
              ".hero-scroll-line",
              { scaleY: 0.28, transformOrigin: "top center", opacity: 0.35 },
              {
                scaleY: 1,
                opacity: 0.85,
                duration: 2.2,
                ease: "sine.inOut",
                repeat: -1,
                yoyo: true,
              }
            );
          }

          // Scrub hero typography out gracefully as the 3D book performs its 360-degree turn
          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
              onUpdate: (self) => {
                scrollStore.s1 = self.progress;
                if (self.isActive && self.progress < 0.82) {
                  setActiveChapter(1);
                }
              },
            },
          });

          scrollTl.to(
            ".hero-copy-block",
            {
              autoAlpha: 0,
              y: reduceMotion ? 0 : -44,
              ease: "none",
            },
            0.38
          );
          scrollTl.to(
            ".hero-bottom-meta",
            {
              autoAlpha: 0,
              ease: "none",
            },
            0.18
          );
        }
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-hero"
      ref={sectionRef}
      className="relative z-10 min-h-[200vh]"
      aria-label="Chapter I: Counting Descent"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="mx-auto flex h-full max-w-[1480px] flex-col justify-between px-8 py-10 sm:px-14 lg:px-20">
          {/* Top spacer so title sits in editorial balance */}
          <div className="h-8" />

          {/* Left-aligned editorial typography balanced against the 3D book on the right */}
          <div className="hero-copy-block max-w-2xl">
            <p className="hero-kicker font-sans text-[11px] font-normal uppercase tracking-[0.26em] text-[#D4A853]">
              Clint Smith &middot; Counting Descent
            </p>

            <h1 className="mt-6 font-serif font-light tracking-[-0.02em] leading-[0.94] text-[#F4EFE6] text-[clamp(3.6rem,7.4vw,7.5rem)]">
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block">What We</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="hero-line block italic text-[#D4A853]">Inherit</span>
              </span>
            </h1>

            <div className="hero-rule mt-8 h-[1px] w-12 bg-[#E86A17]" />

            <p className="hero-pairing mt-7 font-serif italic text-[clamp(1.35rem,2.1vw,1.95rem)] font-light tracking-[-0.01em] text-[#F4EFE6]/90">
              &ldquo;a lineage&rdquo; and &ldquo;Passed Down&rdquo;
            </p>
          </div>

          {/* Bottom-left credits & bottom-center elongating gold hairline */}
          <div className="hero-bottom-meta relative flex items-end justify-between pb-1">
            <p className="hero-credits font-sans text-xs font-light tracking-[0.08em] text-[#F4EFE6]/58">
              Sultan, Mohammad, Joud, and Elijah
            </p>

            <div
              className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center"
              aria-hidden="true"
            >
              <span className="hero-scroll-line block h-14 w-[1px] bg-gradient-to-b from-[#D4A853] to-transparent" />
            </div>

            <div className="w-24" />
          </div>
        </div>
      </div>
    </section>
  );
}
