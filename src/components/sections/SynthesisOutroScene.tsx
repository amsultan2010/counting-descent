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
          scrollStore.s7 = self.progress;
          if (self.isActive) {
            setActiveChapter(7);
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
      className="relative z-10 min-h-[140vh]"
      aria-label="Chapter VII: Final Synthesis"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center px-8 sm:px-14 lg:px-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="font-sans text-[11px] uppercase tracking-[0.26em] text-[#D4A853]">
            Synthesis &middot; Clint Smith
          </p>

          <h2 className="mt-7 font-serif font-light tracking-[-0.02em] leading-[1.02] text-[clamp(3rem,6.5vw,6.5rem)] text-[#F4EFE6]">
            Inheritance is never <span className="italic text-[#D4A853]">neutral.</span>
          </h2>

          <p className="mt-8 max-w-2xl font-serif text-[clamp(1.2rem,1.8vw,1.65rem)] font-light leading-[1.52] text-[#F4EFE6]/82">
            Whether carried in a grandfather&apos;s name or written across a mother&apos;s cheeks, Smith shows that claiming identity means confronting the histories embedded in both society and the self.
          </p>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-8">
            <button
              type="button"
              onClick={onOpenEvidenceKey}
              className="cursor-pointer border-b border-[#D4A853]/70 pb-1.5 font-serif text-lg tracking-[0.04em] text-[#F4EFE6] transition-colors hover:border-[#FF7F2A] hover:text-[#FF7F2A] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#D4A853]"
            >
              Open Evidence Key
            </button>

            <span className="h-4 w-[1px] bg-[#D4A853]/30" aria-hidden="true" />

            <button
              type="button"
              onClick={onReturnToTop}
              className="cursor-pointer border-b border-[#F4EFE6]/30 pb-1.5 font-serif text-lg tracking-[0.04em] text-[#F4EFE6]/72 transition-colors hover:border-[#D4A853] hover:text-[#D4A853] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#D4A853]"
            >
              Return to Top
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
