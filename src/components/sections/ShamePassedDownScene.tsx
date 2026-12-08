"use client";

import { useRef, type CSSProperties } from "react";
import { Glass } from "glisse";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ShamePassedDownSceneProps {
  onOpenEvidence?: (topic: EvidenceTopicId) => void;
}

export default function ShamePassedDownScene({ onOpenEvidence }: ShamePassedDownSceneProps) {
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
          scrollStore.s5 = self.progress;
          if (self.isActive) {
            setActiveChapter(5);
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

      tl.fromTo(
        ".ch5-stage",
        { autoAlpha: 0.25, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.1, ease: "power2.out" },
        0
      );
      tl.fromTo(
        ".heirloom-word",
        { color: "#F3CE7A" },
        { color: "#FF8A38", duration: 0.42, ease: "none" },
        0.22
      );
      tl.fromTo(
        ".ch5-compare",
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out" },
        0.5
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-shame-passed"
      ref={sectionRef}
      className="relative z-10 min-h-[250vh]"
      aria-label="Chapter V: Situational Irony in Passed Down"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 pt-16 pb-10 sm:px-14 sm:pr-20 lg:px-20 lg:pr-24">
        <div className="relative mx-auto flex h-full w-full max-w-[1520px] items-center justify-end">
          <div className="ch5-stage flex w-full max-w-[44rem] flex-col items-end space-y-6 text-right lg:w-[49%] lg:border-l lg:border-[#F3CE7A]/22 lg:pl-12">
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
                Situational Irony &amp; Symbolism · &ldquo;Passed Down&rdquo;
              </p>
            </Glass>

            <blockquote className="text-balance font-serif font-normal tracking-[-0.015em] leading-[1.15] text-[clamp(2.2rem,3.4vw,3.5rem)] text-[#FFFFFF]">
              &ldquo;ashamed of my mother for the{" "}
              <span className="heirloom-word font-medium text-[#F3CE7A]">heirloom</span> of her
              cheeks&rdquo;
            </blockquote>

            <div className="h-[1px] w-16 bg-[#F3CE7A]" aria-hidden="true" />

            <p className="text-pretty font-serif text-xl sm:text-2xl font-normal leading-[1.58] text-[#FAF6EE]/92">
              Smith turns to situational irony when the speaker admits he was &ldquo;ashamed of my mother for the heirloom of her cheeks&rdquo;. An heirloom is supposed to be something valuable a family passes down with pride. Calling inherited freckles an heirloom flips that expectation on its head and captures how a child can resent a physical trait from someone he loves.
            </p>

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
                  padding: "20px 24px",
                  "--lg-glass": "rgb(255 246 232 / 0.15)",
                  "--lg-glass-bend": 1.55,
                  "--lg-glass-depth": 0.42,
                  "--lg-glass-zoom": 1.06,
                  "--lg-glass-dispersion": 0.45,
                  "--lg-rim-shine": 1,
                } as CSSProperties
              }
              className="ch5-compare group w-full cursor-pointer text-right"
            >
              <p className="flex items-start justify-end gap-3 text-pretty font-serif font-normal text-lg sm:text-xl leading-[1.52] text-[#F3CE7A]">
                <span
                  className="mt-1 shrink-0 text-sm text-[#FF8A38]/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF8A38]"
                  aria-hidden="true"
                >
                  ↗
                </span>
                <span>
                  &ldquo;a lineage&rdquo; externalizes family shame as a weapon the speaker wants to unknot. &ldquo;Passed Down&rdquo; turns it into a corporeal trait from his mother that he cannot give back.
                </span>
              </p>
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}
