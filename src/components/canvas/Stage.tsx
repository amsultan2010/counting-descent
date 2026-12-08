"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { dampSmoothScroll, smoothScroll } from "@/lib/scrollStore";
import BookSculpture from "./BookSculpture";
import RifleSculpture from "./RifleSculpture";
import DisentangleThreads from "./DisentangleThreads";
import LineageSignetRings from "./LineageSignetRings";
import HeirloomSculpture from "./HeirloomSculpture";
import HeirloomConstellation from "./HeirloomConstellation";
import AllegoryMedallion from "./AllegoryMedallion";
import AllegoryColonnade from "./AllegoryColonnade";
import HelixSculpture from "./HelixSculpture";
import ColonialAstrolabe from "./ColonialAstrolabe";
import RelicPedestal from "./RelicPedestal";
import CaesuraBeams from "./CaesuraBeams";
import EnjambedHourglass from "./EnjambedHourglass";
import EmberField from "./EmberField";

function SceneChoreography() {
  const signetsRigRef = useRef<THREE.Group>(null);
  const rifleRigRef = useRef<THREE.Group>(null);
  const pedestalRigRef = useRef<THREE.Group>(null);
  const heirloomMirrorRigRef = useRef<THREE.Group>(null);
  const heirloomLocketRigRef = useRef<THREE.Group>(null);
  const medallionRigRef = useRef<THREE.Group>(null);
  const colonnadeRigRef = useRef<THREE.Group>(null);
  const astrolabeRigRef = useRef<THREE.Group>(null);
  const helixRigRef = useRef<THREE.Group>(null);
  const caesuraRigRef = useRef<THREE.Group>(null);
  const hourglassRigRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    dampSmoothScroll(delta, 9.0);

    const t = state.clock.getElapsedTime();
    const s4 = smoothScroll.s4;
    const s5 = smoothScroll.s5;
    const s6 = smoothScroll.s6;
    const s7 = smoothScroll.s7;
    const s8 = smoothScroll.s8;
    const s9 = smoothScroll.s9;
    const s10 = smoothScroll.s10;

    // Calm gallery camera breathing
    state.camera.position.x = Math.sin(t * 0.14) * 0.03;
    state.camera.position.y = Math.cos(t * 0.12) * 0.02;
    state.camera.lookAt(0, 0, 0);

    // =========================================================================
    // CHAPTER IV (Right Stage):
    //   Beats 1-2 (0.00..0.42): SOLO Three-Generation Gold Signet Rings
    //   Beats 3-5 (0.43..1.00): SOLO Grandfather's Rifle + Disentangle Threads
    // =========================================================================
    const signetIn = THREE.MathUtils.smoothstep(s4, 0.0, 0.05);
    const signetOut = THREE.MathUtils.smoothstep(s4, 0.36, 0.43);
    const signetVis = signetIn * (1 - signetOut);

    if (signetsRigRef.current) {
      signetsRigRef.current.visible = signetVis > 0.005;
      if (signetsRigRef.current.visible) {
        const sx = THREE.MathUtils.lerp(3.2, 1.46, signetIn) + signetOut * 2.2;
        const sy = Math.sin(t * 0.42) * 0.025 + signetOut * 0.6;
        signetsRigRef.current.position.set(sx, sy, 0.0);
        signetsRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.76, 1.0, signetIn) * (1 - signetOut * 0.35)
        );
      }
    }

    const rifle4In = THREE.MathUtils.smoothstep(s4, 0.43, 0.5);
    const rifle4Out = THREE.MathUtils.smoothstep(s4, 0.92, 0.99);
    const rifle4Vis = rifle4In * (1 - rifle4Out);

    // =========================================================================
    // CHAPTER VIII (Right Stage):
    //   Beats 1-3 (0.00..0.56): SOLO Sculpted Brass Caesura Monolith Beams
    //   Beats 4-5 (0.57..1.00): SOLO Resting Rifle seated on Obsidian Pedestal
    // =========================================================================
    const caesuraIn = THREE.MathUtils.smoothstep(s8, 0.0, 0.05);
    const caesuraOut = THREE.MathUtils.smoothstep(s8, 0.5, 0.57);
    const caesuraVis = caesuraIn * (1 - caesuraOut);

    if (caesuraRigRef.current) {
      caesuraRigRef.current.visible = caesuraVis > 0.005;
      if (caesuraRigRef.current.visible) {
        const cx = THREE.MathUtils.lerp(3.2, 1.44, caesuraIn) + caesuraOut * 2.2;
        const cy = Math.sin(t * 0.36) * 0.02 + caesuraOut * 0.5;
        caesuraRigRef.current.position.set(cx, cy, 0.0);
        caesuraRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.68, 0.84, caesuraIn) * (1 - caesuraOut * 0.35)
        );
      }
    }

    const rifle8In = THREE.MathUtils.smoothstep(s8, 0.57, 0.65);
    const rifle8Out = THREE.MathUtils.smoothstep(s8, 0.92, 0.99);
    const rifle8Vis = rifle8In * (1 - rifle8Out);

    if (rifleRigRef.current) {
      const showRifle = rifle4Vis > 0.005 || rifle8Vis > 0.005;
      rifleRigRef.current.visible = showRifle;
      if (showRifle) {
        if (rifle4Vis >= rifle8Vis) {
          // Chapter IV Beats 3-5: Solo Rifle + Disentangle Silk Threads
          const rx = THREE.MathUtils.lerp(3.4, 1.48, rifle4In) + rifle4Out * 2.4;
          const ry = Math.sin(t * 0.45) * 0.025;
          rifleRigRef.current.position.set(rx, ry, 0.0);
          rifleRigRef.current.rotation.set(0.1, -0.44 + (s4 - 0.5) * 0.7, 0.24);
          rifleRigRef.current.scale.setScalar(
            THREE.MathUtils.lerp(0.54, 0.64, rifle4In) * (1 - rifle4Out * 0.35)
          );
        } else {
          // Chapter VIII Beats 4-5: Solo Rifle resting calmly on its Obsidian Pedestal
          const rx = THREE.MathUtils.lerp(3.4, 1.46, rifle8In) + rifle8Out * 2.4;
          const ry = THREE.MathUtils.lerp(0.45, -0.05, rifle8In);
          rifleRigRef.current.position.set(rx, ry, 0.0);
          rifleRigRef.current.rotation.set(0.14, -0.36, 0.0);
          rifleRigRef.current.scale.setScalar(
            THREE.MathUtils.lerp(0.56, 0.64, rifle8In) * (1 - rifle8Out * 0.35)
          );
        }
      }
    }

    if (pedestalRigRef.current) {
      pedestalRigRef.current.visible = rifle8Vis > 0.005;
      if (pedestalRigRef.current.visible) {
        const px = THREE.MathUtils.lerp(3.4, 1.46, rifle8In) + rifle8Out * 2.4;
        const py = THREE.MathUtils.lerp(-1.4, -0.18, rifle8In);
        pedestalRigRef.current.position.set(px, py, 0.0);
        pedestalRigRef.current.rotation.set(0.14, -0.36, 0.0);
        pedestalRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.56, 0.64, rifle8In) * (1 - rifle8Out * 0.35)
        );
      }
    }

    // =========================================================================
    // CHAPTER V (Left Stage):
    //   Beats 1-2 (0.00..0.44): SOLO Baroque Gold Hand-Mirror
    //   Beats 3-5 (0.45..1.00): SOLO Opening Baroque Gold Keepsake Locket
    // =========================================================================
    const mirrorIn = THREE.MathUtils.smoothstep(s5, 0.0, 0.05);
    const mirrorOut = THREE.MathUtils.smoothstep(s5, 0.38, 0.45);
    const mirrorVis = mirrorIn * (1 - mirrorOut);

    if (heirloomMirrorRigRef.current) {
      heirloomMirrorRigRef.current.visible = mirrorVis > 0.005;
      if (heirloomMirrorRigRef.current.visible) {
        const mx = THREE.MathUtils.lerp(-3.4, -1.46, mirrorIn) - mirrorOut * 2.2;
        const my = -0.04 + Math.sin(t * 0.45) * 0.025;
        heirloomMirrorRigRef.current.position.set(mx, my, 0.05);
        heirloomMirrorRigRef.current.rotation.set(
          0.04,
          0.22 + Math.sin(t * 0.28) * 0.06 + s5 * 0.55,
          0.02
        );
        heirloomMirrorRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.68, 0.84, mirrorIn) * (1 - mirrorOut * 0.35)
        );
      }
    }

    const locketIn = THREE.MathUtils.smoothstep(s5, 0.45, 0.52);
    const locketOut = THREE.MathUtils.smoothstep(s5, 0.92, 0.99);
    const locketVis = locketIn * (1 - locketOut);

    if (heirloomLocketRigRef.current) {
      heirloomLocketRigRef.current.visible = locketVis > 0.005;
      if (heirloomLocketRigRef.current.visible) {
        const lx = THREE.MathUtils.lerp(-3.4, -1.44, locketIn) - locketOut * 2.2;
        const ly = -0.08 + Math.sin(t * 0.42) * 0.025;
        heirloomLocketRigRef.current.position.set(lx, ly, 0.05);
        heirloomLocketRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.84, 1.06, locketIn) * (1 - locketOut * 0.35)
        );
      }
    }

    // =========================================================================
    // CHAPTER VI (Right Stage):
    //   Beats 1-2 (0.00..0.44): SOLO 12-Point Military Campaign Medallion
    //   Beats 3-5 (0.45..1.00): SOLO Fluted Classical Isolation Colonnade
    // =========================================================================
    const medalIn = THREE.MathUtils.smoothstep(s6, 0.0, 0.05);
    const medalOut = THREE.MathUtils.smoothstep(s6, 0.38, 0.45);
    const medalVis = medalIn * (1 - medalOut);

    if (medallionRigRef.current) {
      medallionRigRef.current.visible = medalVis > 0.005;
      if (medallionRigRef.current.visible) {
        const mx = THREE.MathUtils.lerp(3.4, 1.46, medalIn) + medalOut * 2.2;
        const my = -0.18 + medalOut * 0.55;
        medallionRigRef.current.position.set(mx, my, 0.05);
        medallionRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.74, 0.92, medalIn) * (1 - medalOut * 0.35)
        );
      }
    }

    const colIn = THREE.MathUtils.smoothstep(s6, 0.45, 0.52);
    const colOut = THREE.MathUtils.smoothstep(s6, 0.92, 0.99);
    const colVis = colIn * (1 - colOut);

    if (colonnadeRigRef.current) {
      colonnadeRigRef.current.visible = colVis > 0.005;
      if (colonnadeRigRef.current.visible) {
        const cx = THREE.MathUtils.lerp(3.4, 1.46, colIn) + colOut * 2.2;
        const cy = THREE.MathUtils.lerp(-1.15, -0.62, colIn);
        colonnadeRigRef.current.position.set(cx, cy, 0.05);
        colonnadeRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.62, 0.78, colIn) * (1 - colOut * 0.35)
        );
      }
    }

    // =========================================================================
    // CHAPTER VII (Left Stage):
    //   Beats 1-2 (0.00..0.44): SOLO Antique Brass Colonial Astrolabe & Globe
    //   Beats 3-5 (0.45..1.00): SOLO Molecular-Jewelry DNA Double Helix
    // =========================================================================
    const astroIn = THREE.MathUtils.smoothstep(s7, 0.0, 0.05);
    const astroOut = THREE.MathUtils.smoothstep(s7, 0.38, 0.45);
    const astroVis = astroIn * (1 - astroOut);

    if (astrolabeRigRef.current) {
      astrolabeRigRef.current.visible = astroVis > 0.005;
      if (astrolabeRigRef.current.visible) {
        const ax = THREE.MathUtils.lerp(-3.4, -1.48, astroIn) - astroOut * 2.2;
        const ay = Math.sin(t * 0.38) * 0.025;
        astrolabeRigRef.current.position.set(ax, ay, 0.0);
        astrolabeRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.56, 0.7, astroIn) * (1 - astroOut * 0.35)
        );
      }
    }

    const helix7In = THREE.MathUtils.smoothstep(s7, 0.45, 0.52);
    const helix7Out = THREE.MathUtils.smoothstep(s7, 0.92, 0.99);
    const helix7Vis = helix7In * (1 - helix7Out);

    // =========================================================================
    // CHAPTER IX (Left Stage):
    //   Beats 1-2 (0.00..0.44): SOLO Molecular-Jewelry DNA Double Helix
    //   Beats 3-5 (0.45..1.00): SOLO Turned Brass & Optical Crystal Hourglass
    // =========================================================================
    const helix9In = THREE.MathUtils.smoothstep(s9, 0.0, 0.05);
    const helix9Out = THREE.MathUtils.smoothstep(s9, 0.38, 0.45);
    const helix9Vis = helix9In * (1 - helix9Out);

    const exit10 = 1 - THREE.MathUtils.smoothstep(s10, 0.0, 0.14);

    if (helixRigRef.current) {
      const showHelix = helix7Vis > 0.005 || helix9Vis > 0.005;
      helixRigRef.current.visible = showHelix;
      if (showHelix) {
        const isCh9 = helix9Vis >= helix7Vis;
        const enter = isCh9 ? helix9In : helix7In;
        const exit = isCh9 ? helix9Out : helix7Out;
        const hx = THREE.MathUtils.lerp(-3.4, -1.48, enter) - exit * 2.2;
        const rotY = isCh9
          ? -0.3 + s9 * 1.6 + Math.sin(t * 0.22) * 0.04
          : 0.25 + (s7 - 0.45) * 1.6 + Math.sin(t * 0.22) * 0.03;

        helixRigRef.current.position.set(hx, Math.sin(t * 0.35) * 0.025, -0.1);
        helixRigRef.current.rotation.set(0.04, rotY, 0.0);
        helixRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.56, 0.72, enter) * (1 - exit * 0.35)
        );
      }
    }

    const hgIn = THREE.MathUtils.smoothstep(s9, 0.45, 0.52);
    const hgOut = THREE.MathUtils.smoothstep(s9, 0.92, 0.99);
    const hgVis = hgIn * (1 - hgOut) * exit10;

    if (hourglassRigRef.current) {
      hourglassRigRef.current.visible = hgVis > 0.005;
      if (hourglassRigRef.current.visible) {
        const gx = THREE.MathUtils.lerp(-3.4, -1.48, hgIn) - hgOut * 2.2;
        hourglassRigRef.current.position.set(gx, Math.sin(t * 0.38) * 0.025, 0.05);
        hourglassRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.84, 1.04, hgIn) * (1 - hgOut * 0.35)
        );
      }
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#070504", 0.042]} />

      {/* Procedural museum gallery reflection studio */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FFF5E2"
          position={[4, 5, 5]}
          scale={[7, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#FF8A38"
          position={[-6, 2, -2]}
          scale={[5, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#E6BA62"
          position={[0, -4, 3]}
          scale={6}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Directional raking key light + burnt-orange rim light + warm gallery fill */}
      <ambientLight intensity={0.72} color="#403326" />
      <directionalLight position={[4.2, 5.2, 5.8]} intensity={2.7} color="#FFF3DC" />
      <spotLight
        position={[-5.2, 4.4, -1.8]}
        angle={0.58}
        penumbra={0.85}
        intensity={5.4}
        color="#FF7F2A"
      />
      <pointLight position={[2.0, -2.0, 4.0]} intensity={1.6} color="#E6BA62" distance={15} />

      <Suspense fallback={null}>
        <BookSculpture />
      </Suspense>

      {/* Chapter IV Beats 1-2: SOLO Three-Generation Gold Signet Rings */}
      <group ref={signetsRigRef} visible={false}>
        <LineageSignetRings />
      </group>

      {/* Chapter IV Beats 3-5 & Chapter VIII Beats 4-5: SOLO Rifle (+ Disentangle Threads in Ch IV) */}
      <group ref={rifleRigRef} visible={false}>
        <RifleSculpture />
        <DisentangleThreads />
      </group>

      {/* Chapter VIII Beats 4-5: Obsidian & Gold Relic Pedestal directly supporting the resting rifle */}
      <group ref={pedestalRigRef} visible={false}>
        <RelicPedestal />
      </group>

      {/* Chapter V Beats 1-2: SOLO Baroque Gold Hand-Mirror */}
      <group ref={heirloomMirrorRigRef} visible={false}>
        <HeirloomSculpture />
      </group>

      {/* Chapter V Beats 3-5: SOLO Opening Baroque Gold Keepsake Locket */}
      <group ref={heirloomLocketRigRef} visible={false}>
        <HeirloomConstellation />
      </group>

      {/* Chapter VI Beats 1-2: SOLO 12-Point Military Campaign Medallion */}
      <group ref={medallionRigRef} visible={false}>
        <AllegoryMedallion />
      </group>

      {/* Chapter VI Beats 3-5: SOLO Fluted Classical Isolation Colonnade on Woven Carpet Plinth */}
      <group ref={colonnadeRigRef} visible={false}>
        <AllegoryColonnade />
      </group>

      {/* Chapter VII Beats 1-2: SOLO Antique Brass Colonial Astrolabe & Engraved Globe */}
      <group ref={astrolabeRigRef} visible={false}>
        <ColonialAstrolabe />
      </group>

      {/* Chapter VII Beats 3-5 & Chapter IX Beats 1-2: SOLO Molecular-Jewelry DNA Double Helix */}
      <group ref={helixRigRef} visible={false}>
        <HelixSculpture />
      </group>

      {/* Chapter VIII Beats 1-3: SOLO Sculpted Brass Caesura Monolith Beams */}
      <group ref={caesuraRigRef} visible={false}>
        <CaesuraBeams />
      </group>

      {/* Chapter IX Beats 3-5: SOLO Turned Brass & Optical Crystal Hourglass */}
      <group ref={hourglassRigRef} visible={false}>
        <EnjambedHourglass />
      </group>

      <EmberField />
    </>
  );
}

export default function Stage() {
  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none"
      style={{
        background: [
          "radial-gradient(ellipse 26% 24% at 92% 8%, rgba(232, 106, 23, 0.08) 0%, rgba(232, 106, 23, 0) 68%)",
          "radial-gradient(ellipse 28% 24% at 10% 88%, rgba(212, 168, 83, 0.06) 0%, rgba(212, 168, 83, 0) 66%)",
          "#050505",
        ].join(", "),
      }}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.4], fov: 38, near: 0.1, far: 45 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <SceneChoreography />
      </Canvas>
    </div>
  );
}
