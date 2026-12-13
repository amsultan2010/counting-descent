"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HeroBookSceneProps {
  onAdvance: () => void;
}

export default function HeroBookScene({ onAdvance }: HeroBookSceneProps) {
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
              .from(".hero-line", { yPercent: 108, duration: 1.0, stagger: 0.14 }, 0.12)
              .from(".hero-rule", { scaleX: 0, transformOrigin: "left center", duration: 0.7 }, 0.45)
              .from(".hero-subtitle", { autoAlpha: 0, y: 12, duration: 0.8 }, 0.52)
              .from(".hero-cta", { autoAlpha: 0, y: 10, duration: 0.75 }, 0.65)
              .from(".hero-credits", { autoAlpha: 0, duration: 0.8 }, 0.75);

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

          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
              onUpdate: (self) => {
                scrollStore.s1 = self.progress;
                if (self.isActive && self.progress < 0.85) {
                  setActiveChapter(1);
                }
              },
              onLeave: () => {
                scrollStore.s1 = 1;
              },
              onLeaveBack: () => {
                scrollStore.s1 = 0;
              },
            },
          });

          scrollTl.to(
            ".hero-copy-block",
            {
              autoAlpha: 0,
              y: reduceMotion ? 0 : -36,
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
      className="relative z-10 min-h-[175vh]"
      aria-label="Chapter I: Counting Descent"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Subtle left-side readability gradient keeping the 3D book luminous on the right */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(8, 8, 10, 0.82) 0%, rgba(8, 8, 10, 0.56) 44%, rgba(8, 8, 10, 0.08) 78%)",
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto flex h-full max-w-[1480px] flex-col justify-between px-8 py-10 sm:px-14 lg:px-20">
          <div className="h-8" />

          <div className="hero-copy-block max-w-2xl text-left">
            <h1 className="font-serif font-normal tracking-[-0.025em] leading-[0.95] text-[clamp(4.1rem,8.2vw,8.2rem)]">
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block text-[#FFFFFF]">What We</span>
              </span>
              <span className="block overflow-hidden pb-3">
                <span className="hero-line block text-[#F3CE7A]">Inherit</span>
              </span>
            </h1>

            <div className="hero-rule mt-7 h-[1px] w-16 bg-[#FF8A38]" />

            <p className="hero-subtitle mt-6 max-w-xl font-serif text-[clamp(1.25rem,1.9vw,1.7rem)] font-normal leading-[1.42] text-[#FAF6EE]/92 text-scrim">
              A Comparative IB LangLit Analysis of{" "}
              <span className="italic">&ldquo;a lineage&rdquo;</span> (p. 24) and{" "}
              <span className="italic">&ldquo;Passed Down&rdquo;</span> (p. 36)
            </p>

            <div className="hero-cta mt-8">
              <button
                type="button"
                onClick={onAdvance}
                className="group inline-flex cursor-pointer items-center gap-3 border border-[rgba(212,175,55,0.45)] bg-[rgba(8,8,10,0.72)] px-6 py-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#F3CE7A] transition-colors hover:border-[#F3CE7A] hover:bg-[#D4AF37]/15 hover:text-[#FFFFFF] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
              >
                <span>Advance to II &middot; Comparative Thesis</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </button>
            </div>
          </div>

          <div className="hero-bottom-meta relative flex items-end justify-between pb-1">
            <p className="hero-credits font-sans text-sm sm:text-[15px] font-normal tracking-[0.03em] text-[#FAF6EE]/82">
              Clint Smith, <span className="font-serif italic text-[#F3CE7A]/95">Counting Descent</span>{" "}
              &middot; Sultan, Mohammad, Joud, and Elijah
            </p>

            <div
              className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center"
              aria-hidden="true"
            >
              <span className="hero-scroll-line block h-12 w-[1px] bg-gradient-to-b from-[#F3CE7A] to-transparent" />
            </div>

            <div className="w-16" />
          </div>
        </div>
      </div>
    </section>
  );
}
