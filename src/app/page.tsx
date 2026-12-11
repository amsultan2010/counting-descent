"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollStore, setJumpTargetChapter } from "@/lib/scrollStore";
import type { EvidenceTopicId } from "@/data/content";
import HeroBookScene from "@/components/sections/HeroBookScene";
import ThesisScene from "@/components/sections/ThesisScene";
import PoemsAnatomyScene from "@/components/sections/PoemsAnatomyScene";
import ShameLineageScene from "@/components/sections/ShameLineageScene";
import ShamePassedDownScene from "@/components/sections/ShamePassedDownScene";
import AllegoryLineageScene from "@/components/sections/AllegoryLineageScene";
import AllegoryPassedDownScene from "@/components/sections/AllegoryPassedDownScene";
import FormLineageScene from "@/components/sections/FormLineageScene";
import FormPassedDownScene from "@/components/sections/FormPassedDownScene";
import SynthesisOutroScene from "@/components/sections/SynthesisOutroScene";
import ChapterRail from "@/components/ChapterRail";
import TopGlassToolbar from "@/components/TopGlassToolbar";
import EvidenceKeyDrawer from "@/components/EvidenceKeyDrawer";

gsap.registerPlugin(ScrollTrigger);
gsap.config({ force3D: "auto" });

const Stage = dynamic(() => import("@/components/canvas/Stage"), {
  ssr: false,
});

export default function HomePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [evidenceTopic, setEvidenceTopic] = useState<EvidenceTopicId | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  const openEvidenceTopic = useCallback((topic: EvidenceTopicId | null) => {
    setEvidenceTopic(topic);
    setDrawerOpen(true);
  }, []);

  const handleToggleEvidenceKey = useCallback(() => {
    setDrawerOpen((prev) => {
      if (!prev) {
        setEvidenceTopic(null);
      }
      return !prev;
    });
  }, []);

  useEffect(() => {
    // Slow, weighted, ultra-smooth museum gallery scroll synced 1:1 to every 3D sculpture
    const lenis = new Lenis({
      lerp: 0.052,
      wheelMultiplier: 0.52,
      smoothWheel: true,
      touchMultiplier: 0.82,
    });
    lenisRef.current = lenis;

    // Release any programmatic jump lock on manual user scroll intent
    const onUserScrollIntent = () => {
      setJumpTargetChapter(null);
    };
    window.addEventListener("wheel", onUserScrollIntent, { passive: true });
    window.addEventListener("touchmove", onUserScrollIntent, { passive: true });

    lenis.on("scroll", (e: Lenis) => {
      scrollStore.globalProgress = e.progress;
      scrollStore.scrollVelocity = e.velocity;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${e.progress})`;
      }
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    const sections = Array.from(
      mainRef.current?.querySelectorAll<HTMLElement>(":scope > section") ?? []
    );

    const wakeSection = (el: HTMLElement) => {
      if (el.classList.contains("section-hibernated")) {
        el.classList.remove("section-hibernated");
        el.style.containIntrinsicBlockSize = "";
      }
    };

    const hibernateSection = (el: HTMLElement) => {
      if (!el.classList.contains("section-hibernated")) {
        const h = el.offsetHeight;
        if (h > 0) {
          el.style.containIntrinsicBlockSize = `${h}px`;
          el.classList.add("section-hibernated");
        }
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && sections.length > 0) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (entry.isIntersecting) {
              wakeSection(el);
            } else {
              hibernateSection(el);
            }
          }
        },
        { rootMargin: "240px 0px" }
      );
      sections.forEach((s) => io!.observe(s));
    }

    const onResize = () => {
      sections.forEach(wakeSection);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("resize", onResize);
      io?.disconnect();
      sections.forEach(wakeSection);
      window.removeEventListener("wheel", onUserScrollIntent);
      window.removeEventListener("touchmove", onUserScrollIntent);
      setJumpTargetChapter(null);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (drawerOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [drawerOpen]);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;

    // Wake target section immediately before measuring or scrolling
    if (target.classList.contains("section-hibernated")) {
      target.classList.remove("section-hibernated");
      target.style.containIntrinsicBlockSize = "";
    }

    const chapterById: Record<string, number> = {
      "chapter-hero": 1,
      "chapter-thesis": 2,
      "chapter-poems": 3,
      "chapter-shame-lineage": 4,
      "chapter-shame-passed": 5,
      "chapter-allegory-lineage": 6,
      "chapter-allegory-passed": 7,
      "chapter-form-lineage": 8,
      "chapter-form-passed": 9,
      "chapter-synthesis": 10,
    };

    // Land directly on the framed 3D sculpture & active headline rather than the pre-fade seam
    const landingFractions: Record<string, number> = {
      "chapter-hero": 0,
      "chapter-thesis": 0.22,
      "chapter-poems": 0.34,
      "chapter-shame-lineage": 0.03,
      "chapter-shame-passed": 0.03,
      "chapter-allegory-lineage": 0.03,
      "chapter-allegory-passed": 0.03,
      "chapter-form-lineage": 0.03,
      "chapter-form-passed": 0.03,
      "chapter-synthesis": 0.45,
    };
    const frac = landingFractions[id] ?? 0.15;
    const top = target.getBoundingClientRect().top + window.scrollY;
    const scrollTarget = Math.max(0, top + target.offsetHeight * frac);

    setJumpTargetChapter(chapterById[id] ?? null);

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(scrollTarget, {
        duration: 2.3,
        easing: easeInOutCubic,
        onComplete: () => setJumpTargetChapter(null),
      });
    } else {
      window.scrollTo({ top: scrollTarget, behavior: "smooth" });
      window.setTimeout(() => setJumpTargetChapter(null), 900);
    }
  }, []);

  const scrollToTop = useCallback(() => {
    const hero = document.getElementById("chapter-hero");
    if (hero?.classList.contains("section-hibernated")) {
      hero.classList.remove("section-hibernated");
      hero.style.containIntrinsicBlockSize = "";
    }
    setJumpTargetChapter(1);
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, {
        duration: 2.6,
        easing: easeInOutCubic,
        onComplete: () => setJumpTargetChapter(null),
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.setTimeout(() => setJumpTargetChapter(null), 900);
    }
  }, []);

  return (
    <>
      {/* Whisper-quiet 2px burnished-gold presentation progress filament along top edge */}
      <div
        className="no-print pointer-events-none fixed left-0 top-0 z-50 h-[2px] w-full bg-[#F3CE7A]/10"
        aria-hidden="true"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#D4A853] to-[#FF8A38]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <div className="no-print">
        <Stage />
      </div>

      <TopGlassToolbar
        evidenceOpen={drawerOpen}
        onToggleEvidenceKey={handleToggleEvidenceKey}
        onSelectChapter={scrollToSection}
      />

      <ChapterRail onSelectChapter={scrollToSection} />

      <EvidenceKeyDrawer
        open={drawerOpen}
        onOpenChange={(nextOpen) => {
          setDrawerOpen(nextOpen);
          if (!nextOpen) {
            setEvidenceTopic(null);
          }
        }}
        focusTopic={evidenceTopic}
      />

      {/* 10 spacious, compartmentalized museum presentation chapters (I through X) */}
      <main ref={mainRef} className="no-print relative z-10">
        <HeroBookScene />
        <ThesisScene />
        <PoemsAnatomyScene />
        <ShameLineageScene onOpenEvidence={openEvidenceTopic} />
        <ShamePassedDownScene onOpenEvidence={openEvidenceTopic} />
        <AllegoryLineageScene onOpenEvidence={openEvidenceTopic} />
        <AllegoryPassedDownScene onOpenEvidence={openEvidenceTopic} />
        <FormLineageScene onOpenEvidence={openEvidenceTopic} />
        <FormPassedDownScene onOpenEvidence={openEvidenceTopic} />
        <SynthesisOutroScene
          onOpenEvidenceKey={() => openEvidenceTopic("synthesis")}
          onReturnToTop={scrollToTop}
        />
      </main>
    </>
  );
}
