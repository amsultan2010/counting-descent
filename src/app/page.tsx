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
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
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

    // Refresh ScrollTrigger once web fonts finish loading so sticky heights are exact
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

  // Pause Lenis while Evidence Key drawer is open so drawer scrolling is completely independent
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
      lenisRef.current.scrollTo(target, { duration: 1.4 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.5 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <>
      {/* Persistent full-viewport WebGL 3D stage fixed behind the scroll container */}
      <div className="no-print">
        <Stage />
      </div>

      {/* Projected-cinema SVG film grain overlay */}
      <div className="film-grain-overlay" aria-hidden="true" />

      {/* Minimal right-edge Roman numeral chapter progress rail */}
      <ChapterRail onSelectChapter={scrollToSection} />

      {/* Discreet top-right Evidence Key trigger & obsidian slide-over drawer */}
      <EvidenceKeyDrawer
        open={drawerOpen}
        onOpen={() => setDrawerOpen(true)}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Continuous 7-chapter scrollytelling stage */}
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
