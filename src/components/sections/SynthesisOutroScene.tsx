"use client";

import { useRef, type CSSProperties } from "react";
import { Button } from "glisse";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter, setActiveSculpture } from "@/lib/scrollStore";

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
        start: "top 62%",
        end: "bottom bottom",
        onEnter: () => setActiveSculpture("none"),
        onEnterBack: () => setActiveSculpture("none"),
      });

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          scrollStore.s10 = self.progress;
          if (self.isActive) {
            setActiveChapter(10);
          }
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-synthesis"
      ref={sectionRef}
      className="relative z-10 min-h-[190vh]"
      aria-label="Chapter X: Closing Synthesis"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 pt-16 pb-10 sm:px-14 lg:px-20">
        <div className="mx-auto w-full max-w-[1520px]">
          <div className="max-w-2xl text-left lg:w-[48%]">
            <h2 className="text-balance font-serif font-normal tracking-[-0.025em] leading-[1.0] text-[clamp(3.4rem,6.8vw,6.8rem)] text-[#FFFFFF]">
              Inheritance is never <span className="text-[#F3CE7A]">neutral.</span>
            </h2>

            <p className="mt-8 max-w-2xl text-pretty font-serif font-normal text-[clamp(1.35rem,2vw,1.95rem)] leading-[1.54] text-[#FAF6EE]/92">
              Comparing both poems across family shame, systemic oppression, and poetic form shows history working from two sides at once: outside through a grandfather&apos;s name and gun, and inside through a mother&apos;s freckles and DNA.
            </p>

            <div
              className="mt-12 flex flex-wrap items-center gap-4"
              style={{ "--lg-glass-dispersion": 0.45 } as CSSProperties}
            >
              <Button variant="filled" size="lg" onClick={onOpenEvidenceKey}>
                Open Evidence Key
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
