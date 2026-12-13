"use client";

import { useRef, type CSSProperties } from "react";
import { Button } from "glisse";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function ArrowUpIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 12.5V3.5M4.25 7.25L8 3.5l3.75 3.75" />
    </svg>
  );
}

interface SynthesisOutroSceneProps {
  onOpenEvidenceKey: () => void;
  onReturnToTop: () => void;
}

export default function SynthesisOutroScene({
  onOpenEvidenceKey,
  onReturnToTop,
}: SynthesisOutroSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          scrollStore.s7 = self.progress;
          if (self.isActive) {
            setActiveChapter(7);
          }
        },
        onLeaveBack: () => {
          scrollStore.s7 = 0;
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-synthesis"
      ref={sectionRef}
      className="relative z-10 min-h-[165vh]"
      aria-label="Chapter VII: Closing Synthesis"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 pt-16 pb-10 sm:px-14 lg:px-20">
        {/* Left-column readability scrim leaving the unified 3D closing composition clear on the right */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(8, 8, 10, 0.86) 0%, rgba(8, 8, 10, 0.72) 48%, rgba(8, 8, 10, 0.14) 84%)",
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-[1480px]">
          <div className="max-w-2xl border-l border-[rgba(212,175,55,0.35)] pl-6 text-left sm:pl-8 lg:w-[54%]">
            <p className="font-sans text-xs sm:text-[13px] font-semibold uppercase tracking-[0.2em] text-[#E6BE67]">
              Chapter VII &middot; Closing Synthesis &middot; Sultan
            </p>

            <h2 className="mt-4 text-balance font-serif font-normal tracking-[-0.025em] leading-[1.02] text-[clamp(3.1rem,6vw,5.8rem)] text-[#FFFFFF]">
              Inheritance is never <span className="text-[#F3CE7A]">neutral.</span>
            </h2>

            <p className="mt-6 max-w-2xl text-pretty font-sans text-[15.5px] sm:text-[17px] font-normal leading-[1.68] text-[#FAF6EE]/92">
              Comparing <span className="font-serif italic text-[#F3CE7A]">&ldquo;a lineage&rdquo;</span>{" "}
              and <span className="font-serif italic text-[#F3CE7A]">&ldquo;Passed Down&rdquo;</span>{" "}
              across familial shame, institutional versus biological hierarchy, and active
              confrontation versus quiet permanence demonstrates how history operates on two fronts
              simultaneously: externally through a grandfather&apos;s name and rifle, and internally
              through a mother&apos;s freckles and DNA. Reclaiming Black identity requires
              confronting both the history surrounding the speaker and the history inscribed within
              the body.
            </p>

            <div
              className="mt-9 flex flex-wrap items-center gap-4"
              style={{ "--lg-glass-dispersion": 0.45 } as CSSProperties}
            >
              <Button variant="filled" size="lg" onClick={onOpenEvidenceKey}>
                Open Complete Evidence Key
              </Button>

              <Button size="lg" icon={<ArrowUpIcon />} onClick={onReturnToTop}>
                Return to Top
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
