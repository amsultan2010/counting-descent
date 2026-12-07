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
      className="relative z-10 min-h-[155vh]"
      aria-label="Chapter X: Closing Synthesis"
    >
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="mx-auto w-full max-w-[1520px]">
          <div className="max-w-3xl text-left">
            <h2 className="text-balance font-serif font-normal tracking-[-0.025em] leading-[1.0] text-[clamp(3.4rem,6.8vw,6.8rem)] text-[#FFFFFF]">
              Inheritance is never <span className="text-[#F3CE7A]">neutral.</span>
            </h2>

            <p className="mt-8 max-w-2xl text-pretty font-serif font-normal text-[clamp(1.35rem,2vw,1.95rem)] leading-[1.54] text-[#FAF6EE]/92">
              Whether transmitted through a grandfather&apos;s patronymic and firearm or inscribed across a mother&apos;s cheeks and double-helix, Smith demonstrates that authentic selfhood requires interrogating the histories embedded within both society and the body.
            </p>

            <div className="mt-12 flex flex-wrap items-center gap-10">
              <button
                type="button"
                onClick={onOpenEvidenceKey}
                className="cursor-pointer border-b border-[#F3CE7A] pb-1.5 font-serif text-xl sm:text-2xl font-normal tracking-[0.02em] text-[#FFFFFF] transition-colors hover:border-[#FF8A38] hover:text-[#FF8A38] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F3CE7A]"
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
