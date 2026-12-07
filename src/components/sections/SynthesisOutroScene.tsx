"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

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
      className="relative z-10 min-h-[180vh]"
      aria-label="Chapter X: Final Synthesis"
    >
      {/* Left-aligned monumental close balanced against the returning Counting Descent book on the right */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="text-scrim mx-auto w-full max-w-[1520px]">
          <div className="max-w-3xl">
            <h2 className="font-serif font-semibold tracking-[-0.025em] leading-[0.98] text-[clamp(3.6rem,7.2vw,7.4rem)] text-[#FFFFFF]">
              Inheritance is never{" "}
              <span className="italic font-bold text-[#F3CE7A]">neutral.</span>
            </h2>

            <p className="mt-8 max-w-2xl font-serif font-normal text-[clamp(1.4rem,2.1vw,2rem)] leading-[1.48] text-[#FAF6EE]">
              Whether carried in a grandfather&apos;s name or written across a mother&apos;s cheeks, Smith shows that claiming identity means confronting the histories embedded in both society and the self.
            </p>

            <div className="mt-12 flex flex-wrap items-center gap-10">
              <button
                type="button"
                onClick={onOpenEvidenceKey}
                className="cursor-pointer border-b border-[#F3CE7A] pb-1.5 font-serif text-xl sm:text-2xl font-medium tracking-[0.02em] text-[#FFFFFF] transition-colors hover:border-[#FF8A38] hover:text-[#FF8A38] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F3CE7A]"
              >
                Open Evidence Key
              </button>

              <span className="h-5 w-[1px] bg-[#F3CE7A]/40" aria-hidden="true" />

              <button
                type="button"
                onClick={onReturnToTop}
                className="cursor-pointer border-b border-[#FAF6EE]/45 pb-1.5 font-serif text-xl sm:text-2xl font-normal tracking-[0.02em] text-[#FAF6EE]/85 transition-colors hover:border-[#F3CE7A] hover:text-[#F3CE7A] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F3CE7A]"
              >
                Return to Top
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
