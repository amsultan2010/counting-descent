"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scrollStore, setActiveChapter } from "@/lib/scrollStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function AllegoryLineageScene() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.0,
          onUpdate: (self) => {
            scrollStore.s6 = self.progress;
            if (self.isActive) {
              setActiveChapter(6);
            }
          },
        },
      });

      gsap.set(".ch6-analysis", { autoAlpha: 0, y: 20 });
      gsap.set(".ch6-carpets", { autoAlpha: 0, y: -14 });

      tl.to(".ch6-hook", { autoAlpha: 0, y: -20, duration: 0.14, ease: "power2.in" }, 0.22);
      tl.to(".ch6-analysis", { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.38);

      // Juxtaposition transition: wartime service softens as segregated labor ignites
      tl.to(".ch6-war", { opacity: 0.68, y: 4, duration: 0.2, ease: "none" }, 0.52);
      tl.to(".ch6-carpets", { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.54);
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="chapter-allegory-lineage"
      ref={sectionRef}
      className="relative z-10 min-h-[240vh]"
      aria-label="Chapter VI: Political Betrayal in a lineage"
    >
      {/* Strictly LEFT 43% pure obsidian room — RIGHT 57% holds the 3D Rifle rising upright into a vertical monument */}
      <div className="sticky top-0 flex h-screen w-full items-center px-8 sm:px-14 lg:px-20">
        <div className="text-scrim relative mx-auto flex h-full w-full max-w-[1520px] items-center">
          {/* Hook Beat */}
          <div className="ch6-hook absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 lg:w-[42%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <h2 className="font-serif font-semibold tracking-[-0.02em] leading-[1.06] text-[clamp(2.7rem,4.5vw,4.6rem)] text-[#FFFFFF]">
              Systemic oppression leaves its mark on both society and DNA.
            </h2>
          </div>

          {/* Political Betrayal Analysis */}
          <div className="ch6-analysis absolute left-0 top-1/2 w-full max-w-xl -translate-y-1/2 space-y-7 lg:w-[42%] lg:border-r lg:border-[#F3CE7A]/25 lg:pr-12">
            <div className="flex flex-col gap-4">
              <p className="ch6-war font-serif font-medium tracking-[-0.02em] leading-[1.1] text-[clamp(2rem,3.3vw,3.4rem)] text-[#FFFFFF]">
                &ldquo;fought a war for his country&rdquo;
              </p>
              <span className="h-7 w-[1px] bg-[#F3CE7A]/70" aria-hidden="true" />
              <p className="ch6-carpets font-serif italic font-bold tracking-[-0.02em] leading-[1.1] text-[clamp(2.2rem,3.7vw,3.8rem)] text-[#FF8A38]">
                &ldquo;cleaned carpets for white folks&rdquo;
              </p>
            </div>

            <div className="h-[1px] w-16 bg-[#FF8A38]" aria-hidden="true" />

            <p className="font-serif text-xl sm:text-2xl font-normal leading-[1.55] text-[#FAF6EE]">
              Pairing wartime service with segregated labor exposes a society that uses Black citizens as instruments and leaves them with nothing in return.
            </p>

            <p className="font-serif italic text-lg sm:text-xl text-[#F3CE7A]/90">
              Even today, the speaker is &ldquo;still told i am picking up after white folks&rdquo;.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
