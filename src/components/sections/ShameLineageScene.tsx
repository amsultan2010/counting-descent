"use client";

import { useRef, type CSSProperties } from "react";
import { Glass } from "glisse";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const DISENTANGLE_CHARS = "disentangle".split("");

interface ShameLineageSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function ShameLineageScene({ onOpenEvidence }: ShameLineageSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          scrollStore.s4 = self.progress;
          if (self.isActive) {
            setActiveChapter(4);
          }
        },
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      gsap.set(".ch4-analysis", { autoAlpha: 0, y: 18 });

      tl.to(".ch4-hook", { autoAlpha: 0, y: -18, duration: 0.14, ease: "power2.in" }, 0.2);
      tl.to(".ch4-analysis", { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.36);

      tl.to(
        ".disentangle-char",
        {
          x: (i: number) => (i - 5) * 2.4,
          y: (i: number) => (i % 2 === 0 ? -5 : 5),
          duration: 0.45,
          ease: "none",
        },
        0.4
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-[280vh]"
      aria-label="Chapter IV: Symbolism and Diction in a lineage"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center">
          <div className="ch4-hook absolute left-0 top-1/2 w-full max-w-[44rem] -translate-y-1/2 text-left lg:w-[49%] lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12">
            <h2 className="text-balance font-serif font-normal tracking-[-0.02em] leading-[1.08] text-[clamp(2.4rem,4vw,4.1rem)] text-[#FFFFFF]">
              Both speakers are caught between love for their family and shame over the history attached to them.
            </h2>
          </div>

          <div className="ch4-analysis absolute left-0 top-1/2 w-full max-w-[44rem] -translate-y-1/2 space-y-6 text-left lg:w-[49%] lg:border-r lg:border-[#F3CE7A]/22 lg:pr-12">
            <Glass
              variant="clear"
              className="inline-block"
              style={
                {
                  borderRadius: 14,
                  padding: "6px 16px",
                  "--lg-glass-bend": 1.5,
                  "--lg-glass-depth": 0.5,
                  "--lg-glass-zoom": 1.06,
                  "--lg-glass-dispersion": 0.45,
                  "--lg-rim-shine": 1,
                } as CSSProperties
              }
            >
              <p className="font-serif text-sm sm:text-base font-medium tracking-[0.03em] text-[#F3CE7A]">
                Repeated Symbolism &amp; Diction · &ldquo;a lineage&rdquo;
              </p>
            </Glass>

            <blockquote className="text-balance font-serif font-normal tracking-[-0.015em] leading-[1.16] text-[clamp(2rem,3.1vw,3.25rem)] text-[#FFFFFF]">
              &ldquo;i am trying to{" "}
              <span className="disentangle-word inline-block font-medium text-[#FF8A38]">
                {DISENTANGLE_CHARS.map((ch, idx) => (
                  <span key={idx} className="disentangle-char inline-block">
                    {ch}
                  </span>
                ))}
              </span>{" "}
              my name from my grandfather&apos;s gun&rdquo;
            </blockquote>

            <Glass
              interactive
              role="button"
              tabIndex={0}
              aria-label="Open Evidence Key: Inherited Shame and Familial Burden"
              onClick={() => onOpenEvidence?.("shame")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenEvidence?.("shame");
                }
              }}
              style={
                {
                  borderRadius: 20,
                  padding: "14px 22px",
                  "--lg-glass": "rgb(255 246 232 / 0.15)",
                  "--lg-glass-bend": 1.55,
                  "--lg-glass-depth": 0.42,
                  "--lg-glass-zoom": 1.06,
                  "--lg-glass-dispersion": 0.45,
                  "--lg-rim-shine": 1,
                } as CSSProperties
              }
              className="group inline-block cursor-pointer text-left"
            >
              <p className="flex items-center gap-3 text-pretty font-serif font-normal text-lg sm:text-xl text-[#F3CE7A]">
                <span>&ldquo;the gun left his hand / but i don&apos;t think it ever left him&rdquo;</span>
                <span
                  className="shrink-0 text-sm text-[#FF8A38]/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF8A38]"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </p>
            </Glass>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              Smith repeats the grandfather&apos;s gun until it stops feeling like a physical object and starts acting like trauma itself. Even after it &ldquo;left his hand&rdquo;, it never &ldquo;left him&rdquo;. When the speaker says he is &ldquo;trying to disentangle my name from my grandfather&apos;s gun&rdquo;, that verb &ldquo;disentangle&rdquo; does the heavy lifting. You cannot just drop a knotted rope. Because his patronymic ties him directly to his father and grandfather, his own identity is bound up in that violence.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
