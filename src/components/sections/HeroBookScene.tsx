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

          if (!reduceMotion) {
            const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });
            introTl
              .from(".hero-line", { yPercent: 108, duration: 1.15, stagger: 0.14 }, 0.18)
              .from(".hero-rule", { scaleX: 0, transformOrigin: "left center", duration: 0.8 }, 0.56)
              .from(".hero-pairing", { autoAlpha: 0, y: 16, duration: 0.9 }, 0.66)
              .from(".hero-credits", { autoAlpha: 0, duration: 0.9 }, 0.84);

            gsap.fromTo(
              ".hero-scroll-line",
              { scaleY: 0.28, transformOrigin: "top center", opacity: 0.4 },
              {
                scaleY: 1,
                opacity: 0.9,
                duration: 2.2,
                ease: "sine.inOut",
                repeat: -1,
                yoyo: true,
              }
            );
          }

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
        <div className="mx-auto flex h-full max-w-[1520px] flex-col justify-between px-8 py-10 sm:px-14 lg:px-20">
          <div className="h-6" />

          {/* Left-aligned sculptural Playfair Display title balanced against the 3D book */}
          <div className="hero-copy-block text-scrim max-w-3xl">
            <h1 className="font-serif tracking-[-0.025em] leading-[0.92] text-[clamp(4.4rem,9vw,9rem)]">
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block font-semibold text-[#FFFFFF]">What We</span>
              </span>
              <span className="block overflow-hidden pb-3">
                <span className="hero-line block italic font-bold text-[#F3CE7A]">Inherit</span>
              </span>
            </h1>

            <div className="hero-rule mt-8 h-[2px] w-16 bg-[#FF7F2A]" />

            <p className="hero-pairing mt-7 font-serif italic font-medium text-[clamp(1.75rem,2.7vw,2.65rem)] tracking-[-0.01em] text-[#FAF6EE]">
              &ldquo;a lineage&rdquo; and &ldquo;Passed Down&rdquo;
            </p>
          </div>

          {/* Bottom-left credits & bottom-center elongating gold hairline */}
          <div className="hero-bottom-meta relative flex items-end justify-between pb-1">
            <p className="hero-credits text-scrim font-serif text-base sm:text-lg font-normal tracking-[0.02em] text-[#FAF6EE]/85">
              Sultan, Mohammad, Joud, and Elijah
            </p>

            <div
              className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center"
              aria-hidden="true"
            >
              <span className="hero-scroll-line block h-16 w-[1px] bg-gradient-to-b from-[#F3CE7A] to-transparent" />
            </div>

            <div className="w-24" />
          </div>
        </div>
      </div>
    </section>
  );
}
