"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";
import BookSculpture from "./BookSculpture";
import RifleSculpture from "./RifleSculpture";
import DisentangleThreads from "./DisentangleThreads";
import HeirloomSculpture from "./HeirloomSculpture";
import HelixSculpture from "./HelixSculpture";
import RelicPedestal from "./RelicPedestal";
import EmberField from "./EmberField";

function SceneChoreography() {
  const rifleRigRef = useRef<THREE.Group>(null);
  const pedestalRigRef = useRef<THREE.Group>(null);
  const heirloomRigRef = useRef<THREE.Group>(null);
  const helixRigRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s4 = THREE.MathUtils.clamp(scrollStore.s4, 0, 1);
    const s5 = THREE.MathUtils.clamp(scrollStore.s5, 0, 1);
    const s6 = THREE.MathUtils.clamp(scrollStore.s6, 0, 1);
    const s7 = THREE.MathUtils.clamp(scrollStore.s7, 0, 1);
    const s8 = THREE.MathUtils.clamp(scrollStore.s8, 0, 1);
    const s9 = THREE.MathUtils.clamp(scrollStore.s9, 0, 1);
    const s10 = THREE.MathUtils.clamp(scrollStore.s10, 0, 1);

    // Calm gallery camera breathing
    state.camera.position.x = Math.sin(t * 0.16) * 0.04;
    state.camera.position.y = Math.cos(t * 0.14) * 0.03;
    state.camera.lookAt(0, 0, 0);

    // =========================================================================
    // 1. RIFLE RIG CHOREOGRAPHY
    // =========================================================================
    const rifle = rifleRigRef.current;
    if (rifle) {
      const vis4 =
        THREE.MathUtils.smoothstep(s4, 0.0, 0.14) * (1 - THREE.MathUtils.smoothstep(s4, 0.88, 1.0));
      const vis678 =
        THREE.MathUtils.smoothstep(s6, 0.0, 0.16) * (1 - THREE.MathUtils.smoothstep(s8, 0.86, 1.0));

      const active = vis4 > 0.01 || vis678 > 0.01;
      rifle.visible = active;

      if (active) {
        let rx = 1.72;
        let ry = 0.0 + Math.sin(t * 0.75) * 0.04;
        let rz = 0.0;
        let rotX = 0.12;
        let rotY = -0.35;
        let rotZ = 0.34;
        let scale = 0.76;

        if (vis4 > 0.01 && s6 < 0.001) {
          // Chapter IV: Rifle + braided silk threads strictly inside the right half (clears wider left text & right rail)
          const enter = THREE.MathUtils.smoothstep(s4, 0.0, 0.16);
          const exit = THREE.MathUtils.smoothstep(s4, 0.86, 1.0);
          rx = THREE.MathUtils.lerp(3.6, 1.68, enter) + exit * 2.4;
          ry = 0.04 + Math.sin(t * 0.8) * 0.04;
          rz = -0.1;
          rotX = 0.1 + Math.sin(t * 0.45) * 0.02;
          rotY = -0.48 + s4 * 0.5;
          rotZ = 0.36;
          scale = THREE.MathUtils.lerp(0.58, 0.68, enter) * (1 - exit * 0.4);
        } else {
          // Chapter VI: Re-enters RIGHT and rises smoothly to UPRIGHT VERTICAL
          const enter6 = THREE.MathUtils.smoothstep(s6, 0.0, 0.18);
          const standVertical = THREE.MathUtils.smoothstep(s6, 0.18, 0.82);
          rx = THREE.MathUtils.lerp(3.8, 1.88, enter6);
          ry = Math.sin(t * 0.7) * 0.04;
          rz = 0.0;
          rotX = 0.08;
          rotY = -0.35 + s6 * 0.65;
          rotZ = THREE.MathUtils.lerp(0.32, Math.PI / 2, standVertical);
          scale = THREE.MathUtils.lerp(0.64, 0.76, enter6);

          // Chapter VII: VERTICAL RIFLE glides LEFT (x: -1.86) STRAIGHT INSIDE THE DNA DOUBLE HELIX!
          if (s7 > 0.001) {
            const toHelix = THREE.MathUtils.smoothstep(s7, 0.0, 0.28);
            rx = THREE.MathUtils.lerp(1.88, -1.86, toHelix);
            ry = Math.sin(t * 0.6) * 0.04;
            rz = 0.0;
            rotX = 0.04;
            rotY = t * 0.32 + s7 * 1.4;
            rotZ = Math.PI / 2;
            scale = THREE.MathUtils.lerp(0.76, 0.7, toHelix);
          }

          // Chapter VIII: Glides RIGHT (x: +1.64) and lowers calmly onto the Obsidian & Gold Relic Pedestal!
          if (s8 > 0.001) {
            const settle = THREE.MathUtils.smoothstep(s8, 0.0, 0.4);
            const exit8 = THREE.MathUtils.smoothstep(s8, 0.86, 1.0);
            rx = THREE.MathUtils.lerp(-1.86, 1.64, settle) + exit8 * 2.6;
            ry = THREE.MathUtils.lerp(0.0, -0.05, settle);
            rz = 0.0;
            rotX = THREE.MathUtils.lerp(0.04, 0.14, settle);
            rotY = THREE.MathUtils.lerp(0.4, -0.4, settle);
            rotZ = THREE.MathUtils.lerp(Math.PI / 2, 0.0, settle);
            scale = THREE.MathUtils.lerp(0.7, 0.66, settle) * (1 - exit8 * 0.45);
          }
        }

        rifle.position.set(rx, ry, rz);
        rifle.rotation.set(rotX, rotY, rotZ);
        rifle.scale.setScalar(Math.max(0.001, scale));
      }
    }

    // =========================================================================
    // 2. OBSIDIAN & GOLD RELIC PEDESTAL (Rises smoothly beneath the resting rifle in Chapter VIII!)
    // =========================================================================
    const pedestal = pedestalRigRef.current;
    if (pedestal) {
      const enter8 = THREE.MathUtils.smoothstep(s8, 0.18, 0.52);
      const exit8 = THREE.MathUtils.smoothstep(s8, 0.85, 1.0);
      const presence = enter8 * (1 - exit8);
      pedestal.visible = presence > 0.01;

      if (pedestal.visible) {
        const px = 1.64 + exit8 * 2.6;
        const py = THREE.MathUtils.lerp(-1.8, -0.18, enter8);
        pedestal.position.set(px, py, 0.0);
        pedestal.rotation.set(0.14, -0.4, 0.0);
        pedestal.scale.setScalar(0.66 * (1 - exit8 * 0.45));
      }
    }

    // =========================================================================
    // 3. CLASSICAL ALABASTER CHEEK BUST + BAROQUE GOLD HEIRLOOM MIRROR (Chapter V)
    // =========================================================================
    const heirloom = heirloomRigRef.current;
    if (heirloom) {
      const enter5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.18);
      const exit5 = THREE.MathUtils.smoothstep(s5, 0.84, 1.0);
      const presence = enter5 * (1 - exit5);

      heirloom.visible = presence > 0.01;
      if (heirloom.visible) {
        const hx = THREE.MathUtils.lerp(-3.8, -1.86, enter5) - exit5 * 2.2;
        const hy = 0.02 + Math.sin(t * 0.8) * 0.05;
        const hz = 0.1;
        heirloom.position.set(hx, hy, hz);
        heirloom.rotation.set(0.04, 0.22 + Math.sin(t * 0.4) * 0.2 + (s5 - 0.5) * 0.55, 0.02);
        heirloom.scale.setScalar(THREE.MathUtils.lerp(0.66, 0.96, enter5) * (1 - exit5 * 0.4));
      }
    }

    // =========================================================================
    // 4. MOLECULAR-JEWELRY DNA DOUBLE HELIX (Chapters VII & IX)
    // =========================================================================
    const helix = helixRigRef.current;
    if (helix) {
      const vis7 =
        THREE.MathUtils.smoothstep(s7, 0.0, 0.2) * (1 - THREE.MathUtils.smoothstep(s7, 0.86, 1.0));
      const vis9 =
        THREE.MathUtils.smoothstep(s9, 0.0, 0.18) * (1 - THREE.MathUtils.smoothstep(s9, 0.88, 1.0));
      const exit10 = 1 - THREE.MathUtils.smoothstep(s10, 0.0, 0.15);

      const presence = Math.max(vis7, vis9) * exit10;
      helix.visible = presence > 0.01;

      if (helix.visible) {
        const isCh9 = s9 > 0.001;
        const enter = isCh9
          ? THREE.MathUtils.smoothstep(s9, 0.0, 0.2)
          : THREE.MathUtils.smoothstep(s7, 0.0, 0.22);
        const exit = isCh9
          ? THREE.MathUtils.smoothstep(s9, 0.86, 1.0)
          : THREE.MathUtils.smoothstep(s7, 0.86, 1.0);

        const hx = THREE.MathUtils.lerp(-3.8, -1.86, enter) - exit * 2.4;
        const hy = Math.sin(t * 0.55) * 0.05;
        const hz = -0.15;

        helix.position.set(hx, hy, hz);
        helix.rotation.set(0.04, t * 0.32 + (isCh9 ? s9 * 1.4 : s7 * 1.4), 0.0);
        helix.scale.setScalar(THREE.MathUtils.lerp(0.58, 0.8, enter) * (1 - exit * 0.45));
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fogExp2 attach="fog" args={["#050505", 0.05]} />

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

      <group ref={rifleRigRef} visible={false}>
        <RifleSculpture />
        <DisentangleThreads />
      </group>

      <group ref={pedestalRigRef} visible={false}>
        <RelicPedestal />
      </group>

      <group ref={heirloomRigRef} visible={false}>
        <HeirloomSculpture />
      </group>

      <group ref={helixRigRef} visible={false}>
        <HelixSculpture />
      </group>

      <EmberField />
    </>
  );
}

export default function Stage() {
  return (
    <div
      data-glisse-backdrop=""
      className="fixed inset-0 z-0 pointer-events-none"
      style={{
        background:
          "radial-gradient(ellipse 68% 62% at 50% 48%, #0A0908 0%, #050505 74%)",
      }}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6.4], fov: 38, near: 0.1, far: 45 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          alpha: false,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <SceneChoreography />
      </Canvas>
    </div>
  );
}
