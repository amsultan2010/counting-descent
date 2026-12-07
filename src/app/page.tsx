"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollStore } from "@/lib/scrollStore";
import HeroBookScene from "@/components/sections/HeroBookScene";
import ThesisScene from "@/components/sections/ThesisScene";
import PoemsAnatomyScene from "@/components/sections/PoemsAnatomyScene";
import CoreIdeaOneScene from "@/components/sections/CoreIdeaOneScene";
import CoreIdeaTwoScene from "@/components/sections/CoreIdeaTwoScene";
import CoreIdeaThreeScene from "@/components/sections/CoreIdeaThreeScene";
import SynthesisOutroScene from "@/components/sections/SynthesisOutroScene";
import ChapterRail from "@/components/ChapterRail";
import EvidenceKeyDrawer from "@/components/EvidenceKeyDrawer";

gsap.registerPlugin(ScrollTrigger);

const Stage = dynamic(() => import("@/components/canvas/Stage"), {
  ssr: false,
});

export default function HomePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Weighted, slow, silky-smooth scrolling tuned for live smartboard presentation
    const lenis = new Lenis({
      lerp: 0.055,
      wheelMultiplier: 0.55,
      smoothWheel: true,
      touchMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", (e: Lenis) => {
      scrollStore.globalProgress = e.progress;
      scrollStore.scrollVelocity = e.velocity;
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

    return () => {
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
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.8 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.9 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <>
      <div className="no-print">
        <Stage />
      </div>

      <div className="film-grain-overlay" aria-hidden="true" />

      <ChapterRail onSelectChapter={scrollToSection} />

      <EvidenceKeyDrawer
        open={drawerOpen}
        onOpen={() => setDrawerOpen(true)}
        onClose={() => setDrawerOpen(false)}
      />

      <main className="no-print relative z-10">
        <HeroBookScene />
        <ThesisScene />
        <PoemsAnatomyScene />
        <CoreIdeaOneScene />
        <CoreIdeaTwoScene />
        <CoreIdeaThreeScene />
        <SynthesisOutroScene
          onOpenEvidenceKey={() => setDrawerOpen(true)}
          onReturnToTop={scrollToTop}
        />
      </main>
    </>
  );
}
