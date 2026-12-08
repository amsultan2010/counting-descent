"use client";

import { useRef, type CSSProperties } from "react";
import { Glass } from "glisse";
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
              .from(".hero-line", { yPercent: 108, duration: 1.05, stagger: 0.14 }, 0.15)
              .from(".hero-rule", { scaleX: 0, transformOrigin: "left center", duration: 0.75 }, 0.5)
              .from(".hero-pairing", { autoAlpha: 0, y: 14, duration: 0.85 }, 0.6)
              .from(".hero-credits", { autoAlpha: 0, duration: 0.85 }, 0.78);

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
            },
          });

          scrollTl.to(
            ".hero-copy-block",
            {
              autoAlpha: 0,
              y: reduceMotion ? 0 : -40,
              ease: "none",
            },
            0.35
          );
          scrollTl.to(
            ".hero-bottom-meta",
            {
              autoAlpha: 0,
              ease: "none",
            },
            0.16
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
      className="relative z-10 min-h-[300vh]"
      aria-label="Chapter I: Counting Descent"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="mx-auto flex h-full max-w-[1520px] flex-col justify-between px-8 py-10 sm:px-14 lg:px-20">
          <div className="h-6" />

          {/* Clean, refined Playfair Display weight 400 (no heavy bold, no random italics, no dark block shadow) */}
          <div className="hero-copy-block max-w-3xl text-left">
            <h1 className="font-serif font-normal tracking-[-0.025em] leading-[0.94] text-[clamp(4.4rem,8.6vw,8.6rem)]">
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block text-[#FFFFFF]">What We</span>
              </span>
              <span className="block overflow-hidden pb-3">
                <span className="hero-line block text-[#F3CE7A]">Inherit</span>
              </span>
            </h1>

            <div className="hero-rule mt-8 h-[1px] w-16 bg-[#FF8A38]" />

            <p className="hero-pairing mt-7 font-serif font-normal text-[clamp(1.65rem,2.4vw,2.4rem)] tracking-[-0.01em] text-[#FAF6EE]">
              <span className="italic">&ldquo;a lineage&rdquo;</span> and{" "}
              <span className="italic">&ldquo;Passed Down&rdquo;</span>
            </p>
          </div>

          <div className="hero-bottom-meta relative flex items-end justify-between pb-1">
            <Glass
              variant="clear"
              className="hero-credits inline-block"
              style={
                {
                  borderRadius: 999,
                  padding: "7px 18px",
                  "--lg-glass-bend": 1.55,
                  "--lg-glass-depth": 0.55,
                  "--lg-glass-zoom": 1.08,
                  "--lg-glass-dispersion": 0.45,
                  "--lg-rim-shine": 1,
                } as CSSProperties
              }
            >
              <p className="font-serif text-sm sm:text-base font-normal tracking-[0.03em] text-[#FAF6EE]/90">
                Sultan, Mohammad, Joud, and Elijah
              </p>
            </Glass>

            <div
              className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center"
              aria-hidden="true"
            >
              <span className="hero-scroll-line block h-14 w-[1px] bg-gradient-to-b from-[#F3CE7A] to-transparent" />
            </div>

            <div className="w-24" />
          </div>
        </div>
      </div>
    </section>
  );
}
