"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ThesisScene() {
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
          scrollStore.s2 = self.progress;
          if (self.isActive) {
            setActiveChapter(2);
          }
        },
        onLeave: () => {
          scrollStore.s2 = 1;
        },
        onLeaveBack: () => {
          scrollStore.s2 = 0;
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-thesis"
      ref={sectionRef}
      className="relative z-10 min-h-[155vh]"
      aria-label="Chapter II: Overarching Comparative Thesis"
    >
      <div className="sticky top-0 flex min-h-screen w-full items-center justify-center px-6 py-20 sm:px-14 lg:px-20">
        <div className="stage-scrim-radial mx-auto w-full max-w-[1160px] border-y border-[rgba(212,175,55,0.28)] px-6 py-10 sm:px-12 sm:py-14">
          <p className="text-center font-sans text-xs sm:text-[13px] font-semibold uppercase tracking-[0.2em] text-[#E6BE67]">
            Chapter II &middot; Overarching Comparative Thesis
          </p>

          <h2 className="mx-auto mt-6 max-w-4xl text-center font-serif text-[clamp(1.65rem,3vw,2.65rem)] font-normal leading-[1.32] tracking-[-0.015em] text-[#FAF6EE] text-scrim">
            Across <span className="italic text-[#F3CE7A]">&ldquo;a lineage&rdquo;</span> and{" "}
            <span className="italic text-[#F3CE7A]">&ldquo;Passed Down&rdquo;</span>, Clint Smith
            examines how Black identity is shaped by unchosen historical inheritances: one
            externalized through lineage, war, and labor, and the other internalized within
            complexion and DNA.
          </h2>

          {/* Two Anchor Columns separated by a thin vertical gold line */}
          <div className="mt-10 grid grid-cols-1 border-t border-[rgba(212,175,55,0.28)] pt-8 md:grid-cols-2 md:divide-x md:divide-[rgba(212,175,55,0.28)]">
            <div className="pb-6 md:pb-0 md:pr-10 md:text-right">
              <p className="font-serif text-xl sm:text-2xl italic text-[#F3CE7A]">
                &ldquo;a lineage&rdquo;{" "}
                <span className="not-italic font-sans text-xs uppercase tracking-[0.14em] text-[#FAF6EE]/65">
                  (p. 24)
                </span>
              </p>
              <p className="mt-2.5 font-sans text-sm sm:text-base tracking-[0.04em] text-[#FAF6EE]/90">
                External &middot; Patronymic &middot; Institutional &middot; Active Confrontation
              </p>
            </div>

            <div className="border-t border-[rgba(212,175,55,0.28)] pt-6 md:border-t-0 md:pl-10 md:pt-0 md:text-left">
              <p className="font-serif text-xl sm:text-2xl italic text-[#F3CE7A]">
                &ldquo;Passed Down&rdquo;{" "}
                <span className="not-italic font-sans text-xs uppercase tracking-[0.14em] text-[#FAF6EE]/65">
                  (p. 36)
                </span>
              </p>
              <p className="mt-2.5 font-sans text-sm sm:text-base tracking-[0.04em] text-[#FAF6EE]/90">
                Internal &middot; Maternal &middot; Biological &middot; Quiet Permanence
              </p>
            </div>
          </div>

          <p className="mt-9 border-t border-[rgba(212,175,55,0.22)] pt-5 text-center font-sans text-xs sm:text-[13px] tracking-[0.12em] uppercase text-[#FAF6EE]/68">
            Student B Integrated Model &middot; Three Conceptual Comparative Ideas &middot; Eighteen
            IB Literary Techniques
          </p>
        </div>
      </div>
    </section>
  );
}
