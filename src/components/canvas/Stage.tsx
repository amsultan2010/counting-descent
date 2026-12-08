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
import AllegoryColonnade from "./AllegoryColonnade";
import HelixSculpture from "./HelixSculpture";
import ColonialAstrolabe from "./ColonialAstrolabe";
import RelicPedestal from "./RelicPedestal";
import CaesuraBeams from "./CaesuraBeams";
import EnjambedHourglass from "./EnjambedHourglass";
import EmberField from "./EmberField";

function SceneChoreography() {
  const rifleRigRef = useRef<THREE.Group>(null);
  const signetsRigRef = useRef<THREE.Group>(null);
  const pedestalRigRef = useRef<THREE.Group>(null);
  const caesuraRigRef = useRef<THREE.Group>(null);
  const heirloomRigRef = useRef<THREE.Group>(null);
  const colonnadeRigRef = useRef<THREE.Group>(null);
  const helixRigRef = useRef<THREE.Group>(null);
  const astrolabeRigRef = useRef<THREE.Group>(null);
  const hourglassRigRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    // Advance frame-rate independent damped scroll state once per frame before reading transforms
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
    state.camera.position.x = Math.sin(t * 0.14) * 0.035;
    state.camera.position.y = Math.cos(t * 0.12) * 0.025;
    state.camera.lookAt(0, 0, 0);

    // =========================================================================
    // 1. RIFLE RIG CHOREOGRAPHY (C1-continuous, purely scroll-synced, zero snaps)
    // =========================================================================
    const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.05);
    const exit4 = THREE.MathUtils.smoothstep(s4, 0.92, 0.99);
    const vis4 = enter4 * (1 - exit4);

    const u678 = s6 + s7 + s8;
    const enter6 = THREE.MathUtils.smoothstep(u678, 0.0, 0.05);
    const exit8 = THREE.MathUtils.smoothstep(u678, 2.92, 2.99);
    const vis678 = enter6 * (1 - exit8);

    const rifle = rifleRigRef.current;
    if (rifle) {
      const active = vis4 > 0.005 || vis678 > 0.005;
      rifle.visible = active;

      if (active) {
        let rx = 1.64;
        let ry = -0.34;
        let rz = 0.0;
        let rotX = 0.1;
        let rotY = -0.42;
        let rotZ = 0.24;
        let scale = 0.62;

        if (vis4 >= vis678) {
          // Chapter IV: Rifle + braided silk threads seated below the interlocking signet rings on the right
          rx = THREE.MathUtils.lerp(3.5, 1.62, enter4) + exit4 * 2.4;
          ry = -0.42 + Math.sin(t * 0.45) * 0.025;
          rz = -0.1;
          rotX = 0.1 + Math.sin(t * 0.32) * 0.015;
          rotY = -0.46 + s4 * 0.52;
          rotZ = 0.22;
          scale = THREE.MathUtils.lerp(0.52, 0.62, enter4) * (1 - exit4 * 0.35);
        } else {
          // Chapters VI -> VII -> VIII: single unbroken parametric arc u678 in [0, 3]
          const standVertical = THREE.MathUtils.smoothstep(u678, 0.18, 0.72);
          const toHelix = THREE.MathUtils.smoothstep(u678, 0.94, 1.04);
          const settle8 = THREE.MathUtils.smoothstep(u678, 1.94, 2.04);

          // In Ch VI, rifle frames subtly behind the Allegory Colonnade & Medallion;
          // In Ch VII, locks vertically beside DNA Helix & Astrolabe on left;
          // In Ch VIII, rests horizontally on the Obsidian & Gold Pedestal beneath the Caesura Beams on right.
          const x6 = THREE.MathUtils.lerp(3.8, 2.28, enter6);
          const x7 = THREE.MathUtils.lerp(x6, -1.78, toHelix);
          rx = THREE.MathUtils.lerp(x7, 1.62, settle8) + exit8 * 2.5;

          const y6 = 0.08 + Math.sin(t * 0.4) * 0.025;
          const y7 = THREE.MathUtils.lerp(y6, 0.0, toHelix);
          ry = THREE.MathUtils.lerp(y7, -0.58, settle8);

          const z6 = -0.78;
          const z7 = THREE.MathUtils.lerp(z6, -0.35, toHelix);
          rz = THREE.MathUtils.lerp(z7, 0.0, settle8);

          rotX = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(0.08, 0.04, toHelix),
            0.14,
            settle8
          );

          const yaw6 = -0.48 + THREE.MathUtils.clamp(u678, 0, 1) * 0.62;
          const yaw7 = yaw6 + THREE.MathUtils.clamp(u678 - 1.0, 0, 1) * 1.1;
          rotY =
            THREE.MathUtils.lerp(yaw7, -0.36, settle8) +
            Math.sin(t * 0.22) * 0.03 * (1 - settle8);

          rotZ = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(0.28, Math.PI / 2, standVertical),
            0.0,
            settle8
          );

          const sc6 = THREE.MathUtils.lerp(0.48, 0.54, enter6);
          const sc7 = THREE.MathUtils.lerp(sc6, 0.64, toHelix);
          scale = THREE.MathUtils.lerp(sc7, 0.62, settle8) * (1 - exit8 * 0.35);
        }

        rifle.position.set(rx, ry, rz);
        rifle.rotation.set(rotX, rotY, rotZ);
        rifle.scale.setScalar(Math.max(0.001, scale));
      }
    }

    // =========================================================================
    // 1B. THREE-GENERATION SIGNET RINGS (Chapter IV, suspended above the rifle)
    // =========================================================================
    const signets = signetsRigRef.current;
    if (signets) {
      signets.visible = vis4 > 0.005;
      if (signets.visible) {
        const sx = THREE.MathUtils.lerp(3.4, 1.56, enter4) + exit4 * 2.4;
        const sy = 0.66 + Math.sin(t * 0.42) * 0.025;
        signets.position.set(sx, sy, 0.14);
        signets.scale.setScalar(THREE.MathUtils.lerp(0.55, 0.72, enter4) * (1 - exit4 * 0.35));
      }
    }

    // =========================================================================
    // 2. OBSIDIAN & GOLD RELIC PEDESTAL + CAESURA BEAMS (Chapter VIII, right half)
    // =========================================================================
    const enter8 = THREE.MathUtils.smoothstep(s8, 0.0, 0.06);
    const exit8Local = THREE.MathUtils.smoothstep(s8, 0.92, 0.99);
    const presence8 = enter8 * (1 - exit8Local);

    const pedestal = pedestalRigRef.current;
    if (pedestal) {
      pedestal.visible = presence8 > 0.005;
      if (pedestal.visible) {
        const px = 1.62 + exit8Local * 2.5;
        const py = THREE.MathUtils.lerp(-1.9, -0.71, enter8);
        pedestal.position.set(px, py, 0.0);
        pedestal.rotation.set(0.14, -0.36, 0.0);
        pedestal.scale.setScalar(0.62 * (1 - exit8Local * 0.35));
      }
    }

    const caesura = caesuraRigRef.current;
    if (caesura) {
      caesura.visible = presence8 > 0.005;
      if (caesura.visible) {
        const cx = THREE.MathUtils.lerp(3.4, 1.58, enter8) + exit8Local * 2.4;
        const cy = 0.44 + Math.sin(t * 0.36) * 0.02;
        caesura.position.set(cx, cy, -0.08);
        caesura.scale.setScalar(THREE.MathUtils.lerp(0.58, 0.74, enter8) * (1 - exit8Local * 0.35));
      }
    }

    // =========================================================================
    // 3. BAROQUE GOLD HEIRLOOM MIRROR + FRECKLE CONSTELLATION & LOCKET (Chapter V)
    // =========================================================================
    const heirloom = heirloomRigRef.current;
    if (heirloom) {
      const enter5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.05);
      const exit5 = THREE.MathUtils.smoothstep(s5, 0.92, 0.99);
      const presence = enter5 * (1 - exit5);

      heirloom.visible = presence > 0.005;
      if (heirloom.visible) {
        const hx = THREE.MathUtils.lerp(-3.5, -1.62, enter5) - exit5 * 2.2;
        const hy = -0.02 + Math.sin(t * 0.45) * 0.03;
        const hz = 0.08;
        heirloom.position.set(hx, hy, hz);
        heirloom.rotation.set(0.04, 0.22 + Math.sin(t * 0.28) * 0.06 + (s5 - 0.5) * 0.55, 0.02);
        heirloom.scale.setScalar(THREE.MathUtils.lerp(0.58, 0.76, enter5) * (1 - exit5 * 0.35));
      }
    }

    // =========================================================================
    // 3B. ALLEGORY COLONNADE & CAMPAIGN MEDALLION (Chapter VI, right half)
    // =========================================================================
    const colonnade = colonnadeRigRef.current;
    if (colonnade) {
      const enter6Local = THREE.MathUtils.smoothstep(s6, 0.0, 0.05);
      const exit6Local = THREE.MathUtils.smoothstep(s6, 0.92, 0.99);
      const presence6 = enter6Local * (1 - exit6Local);

      colonnade.visible = presence6 > 0.005;
      if (colonnade.visible) {
        const cx = THREE.MathUtils.lerp(3.5, 1.54, enter6Local) + exit6Local * 2.4;
        const cy = 0.02 + Math.sin(t * 0.38) * 0.02;
        colonnade.position.set(cx, cy, 0.14);
        colonnade.scale.setScalar(THREE.MathUtils.lerp(0.58, 0.76, enter6Local) * (1 - exit6Local * 0.35));
      }
    }

    // =========================================================================
    // 4. MOLECULAR-JEWELRY DNA DOUBLE HELIX + ASTROLABE (Ch VII) + HOURGLASS (Ch IX)
    // =========================================================================
    const enter7 = THREE.MathUtils.smoothstep(s7, 0.0, 0.05);
    const exit7 = THREE.MathUtils.smoothstep(s7, 0.92, 0.99);
    const vis7 = enter7 * (1 - exit7);

    const enter9 = THREE.MathUtils.smoothstep(s9, 0.0, 0.05);
    const exit9 = THREE.MathUtils.smoothstep(s9, 0.92, 0.99);
    const vis9 = enter9 * (1 - exit9);

    const exit10 = 1 - THREE.MathUtils.smoothstep(s10, 0.0, 0.16);
    const helixPresence = Math.max(vis7, vis9) * exit10;

    const helix = helixRigRef.current;
    if (helix) {
      helix.visible = helixPresence > 0.005;
      if (helix.visible) {
        const isCh9 = vis9 > vis7;
        const enter = isCh9 ? enter9 : enter7;
        const exit = isCh9 ? exit9 : exit7;

        const hx = THREE.MathUtils.lerp(-3.8, -1.78, enter) - exit * 2.4;
        const hy = Math.sin(t * 0.35) * 0.03;
        const hz = -0.15;

        const rotY = isCh9
          ? -0.35 + s9 * 1.45 + Math.sin(t * 0.22) * 0.04
          : 0.25 + s7 * 1.25 + Math.sin(t * 0.22) * 0.03;

        helix.position.set(hx, hy, hz);
        helix.rotation.set(0.04, rotY, 0.0);
        helix.scale.setScalar(THREE.MathUtils.lerp(0.54, 0.74, enter) * (1 - exit * 0.35));
      }
    }

    const astrolabe = astrolabeRigRef.current;
    if (astrolabe) {
      astrolabe.visible = vis7 > 0.005;
      if (astrolabe.visible) {
        const ax = THREE.MathUtils.lerp(-3.8, -1.78, enter7) - exit7 * 2.4;
        astrolabe.position.set(ax, Math.sin(t * 0.35) * 0.03, -0.12);
        astrolabe.scale.setScalar(THREE.MathUtils.lerp(0.52, 0.72, enter7) * (1 - exit7 * 0.35));
      }
    }

    const hourglass = hourglassRigRef.current;
    if (hourglass) {
      const hgPresence = vis9 * exit10;
      hourglass.visible = hgPresence > 0.005;
      if (hourglass.visible) {
        const gx = THREE.MathUtils.lerp(-3.8, -1.78, enter9) - exit9 * 2.4;
        hourglass.position.set(gx, Math.sin(t * 0.35) * 0.03, -0.12);
        hourglass.scale.setScalar(THREE.MathUtils.lerp(0.52, 0.74, enter9) * (1 - exit9 * 0.35));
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
          intensity={2.7}
          color="#FFF5E2"
          position={[4, 5, 5]}
          scale={[7, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.1}
          color="#FF8A38"
          position={[-6, 2, -2]}
          scale={[5, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.1}
          color="#E6BA62"
          position={[0, -4, 3]}
          scale={6}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Directional raking key light + burnt-orange rim light + warm gallery fill */}
      <ambientLight intensity={0.68} color="#3D3124" />
      <directionalLight position={[4.2, 5.2, 5.8]} intensity={2.6} color="#FFF3DC" />
      <spotLight
        position={[-5.2, 4.4, -1.8]}
        angle={0.58}
        penumbra={0.85}
        intensity={5.2}
        color="#FF7F2A"
      />
      <pointLight position={[2.0, -2.0, 4.0]} intensity={1.5} color="#E6BA62" distance={15} />

      <Suspense fallback={null}>
        <BookSculpture />
      </Suspense>

      {/* Chapter IV, VI, VII, VIII: Grandfather's Rifle + Braided Silk Threads */}
      <group ref={rifleRigRef} visible={false}>
        <RifleSculpture />
        <DisentangleThreads />
      </group>

      {/* Chapter IV: Three Interlocking Generational Gold Signet Rings */}
      <group ref={signetsRigRef} visible={false}>
        <LineageSignetRings />
      </group>

      {/* Chapter V: Baroque Gold Mirror + Freckle Constellation & Opening Keepsake Locket */}
      <group ref={heirloomRigRef} visible={false}>
        <HeirloomSculpture />
        <HeirloomConstellation />
      </group>

      {/* Chapter VI: Military Campaign Medallion + Woven Carpet Plinth & Classical Isolation Colonnade */}
      <group ref={colonnadeRigRef} visible={false}>
        <AllegoryColonnade />
      </group>

      {/* Chapter VII & IX: Molecular-Jewelry DNA Double Helix */}
      <group ref={helixRigRef} visible={false}>
        <HelixSculpture />
      </group>

      {/* Chapter VII: Antique Brass Colonial Astrolabe & Armillary Sphere */}
      <group ref={astrolabeRigRef} visible={false}>
        <ColonialAstrolabe />
      </group>

      {/* Chapter VIII: Obsidian & Gold Relic Pedestal + Floating Machined-Brass Caesura Beams */}
      <group ref={pedestalRigRef} visible={false}>
        <RelicPedestal />
      </group>
      <group ref={caesuraRigRef} visible={false}>
        <CaesuraBeams />
      </group>

      {/* Chapter IX: Enjambed Golden Couplet Ribbons & Turned Brass Hourglass */}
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
