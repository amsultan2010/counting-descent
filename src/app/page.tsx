"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollStore, setJumpTargetChapter } from "@/lib/scrollStore";
import { CHAPTERS, COMPARATIVE_SPREADS, type EvidenceTopicId } from "@/data/content";
import HeroBookScene from "@/components/sections/HeroBookScene";
import ThesisScene from "@/components/sections/ThesisScene";
import PoemsAnatomyScene from "@/components/sections/PoemsAnatomyScene";
import ComparativeSpreadScene from "@/components/sections/ComparativeSpreadScene";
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
      lerp: 0.058,
      wheelMultiplier: 0.56,
      smoothWheel: true,
      touchMultiplier: 0.84,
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
      "chapter-core-1": 4,
      "chapter-core-2": 5,
      "chapter-core-3": 6,
      "chapter-synthesis": 7,
    };

    const landingFractions: Record<string, number> = {
      "chapter-hero": 0,
      "chapter-thesis": 0.22,
      "chapter-poems": 0.34,
      "chapter-core-1": 0.14,
      "chapter-core-2": 0.26,
      "chapter-core-3": 0.14,
      "chapter-synthesis": 0.42,
    };
    const frac = landingFractions[id] ?? 0.12;
    const top = target.getBoundingClientRect().top + window.scrollY;
    const scrollTarget = Math.max(0, top + target.offsetHeight * frac);

    setJumpTargetChapter(chapterById[id] ?? null);

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(scrollTarget, {
        duration: 1.6,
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
        duration: 1.8,
        easing: easeInOutCubic,
        onComplete: () => setJumpTargetChapter(null),
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.setTimeout(() => setJumpTargetChapter(null), 900);
    }
  }, []);

  // Keyboard arrow / PageUp / PageDown chapter navigation for live classroom presentation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const currentIdx = Math.max(
        0,
        CHAPTERS.findIndex((c) => c.index === scrollStore.activeChapter)
      );

      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
        const next = CHAPTERS[currentIdx + 1];
        if (next) {
          e.preventDefault();
          scrollToSection(next.id);
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        const prev = CHAPTERS[currentIdx - 1];
        if (prev) {
          e.preventDefault();
          scrollToSection(prev.id);
        }
      } else if (e.key === "Home") {
        e.preventDefault();
        scrollToTop();
      } else if (e.key === "End") {
        e.preventDefault();
        scrollToSection(CHAPTERS[CHAPTERS.length - 1].id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, scrollToSection, scrollToTop]);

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

      {/* 7 high-impact comparative presentation chapters (I through VII) */}
      <main ref={mainRef} className="no-print relative z-10">
        <HeroBookScene onAdvance={() => scrollToSection("chapter-thesis")} />
        <ThesisScene />
        <PoemsAnatomyScene />
        {COMPARATIVE_SPREADS.map((spread) => (
          <ComparativeSpreadScene
            key={spread.id}
            spread={spread}
            onOpenEvidence={openEvidenceTopic}
          />
        ))}
        <SynthesisOutroScene
          onOpenEvidenceKey={() => openEvidenceTopic("synthesis")}
          onReturnToTop={scrollToTop}
        />
      </main>
    </>
  );
}
