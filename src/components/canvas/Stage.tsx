"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { dampSmoothScroll, smoothScroll } from "@/lib/scrollStore";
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
    const rifle = rifleRigRef.current;
    if (rifle) {
      const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.28);
      const exit4 = THREE.MathUtils.smoothstep(s4, 0.78, 0.99);
      const vis4 = enter4 * (1 - exit4);

      const u678 = s6 + s7 + s8;
      const enter6 = THREE.MathUtils.smoothstep(u678, 0.0, 0.32);
      const exit8 = THREE.MathUtils.smoothstep(u678, 2.76, 2.99);
      const vis678 = enter6 * (1 - exit8);

      const active = vis4 > 0.005 || vis678 > 0.005;
      rifle.visible = active;

      if (active) {
        let rx = 1.68;
        let ry = 0.0;
        let rz = 0.0;
        let rotX = 0.1;
        let rotY = -0.42;
        let rotZ = 0.34;
        let scale = 0.68;

        if (vis4 >= vis678) {
          // Chapter IV: Rifle + braided silk threads strictly inside the right half
          rx = THREE.MathUtils.lerp(3.6, 1.68, enter4) + exit4 * 2.4;
          ry = 0.04 + Math.sin(t * 0.45) * 0.025;
          rz = -0.1;
          rotX = 0.1 + Math.sin(t * 0.32) * 0.015;
          rotY = -0.48 + s4 * 0.55;
          rotZ = 0.34;
          scale = THREE.MathUtils.lerp(0.56, 0.68, enter4) * (1 - exit4 * 0.35);
        } else {
          // Chapters VI -> VII -> VIII: single unbroken parametric arc u678 in [0, 3]
          const standVertical = THREE.MathUtils.smoothstep(u678, 0.22, 0.86);
          const toHelix = THREE.MathUtils.smoothstep(u678, 1.0, 1.45);
          const settle8 = THREE.MathUtils.smoothstep(u678, 2.0, 2.55);

          const x6 = THREE.MathUtils.lerp(3.8, 1.86, enter6);
          const x7 = THREE.MathUtils.lerp(x6, -1.86, toHelix);
          rx = THREE.MathUtils.lerp(x7, 1.64, settle8) + exit8 * 2.5;

          ry = THREE.MathUtils.lerp(Math.sin(t * 0.4) * 0.025, -0.05, settle8);
          rz = 0.0;

          rotX = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(0.08, 0.04, toHelix),
            0.14,
            settle8
          );

          // Continuous yaw across Ch VI -> Ch VII (locked to Helix) -> Ch VIII (resting on Pedestal)
          const yaw6 = -0.42 + THREE.MathUtils.clamp(u678, 0, 1) * 0.67;
          const yaw7 = yaw6 + THREE.MathUtils.clamp(u678 - 1.0, 0, 1) * 1.15;
          rotY =
            THREE.MathUtils.lerp(yaw7, -0.4, settle8) +
            Math.sin(t * 0.22) * 0.03 * (1 - settle8);

          rotZ = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(0.32, Math.PI / 2, standVertical),
            0.0,
            settle8
          );

          const sc6 = THREE.MathUtils.lerp(0.62, 0.76, enter6);
          const sc7 = THREE.MathUtils.lerp(sc6, 0.7, toHelix);
          scale = THREE.MathUtils.lerp(sc7, 0.66, settle8) * (1 - exit8 * 0.35);
        }

        rifle.position.set(rx, ry, rz);
        rifle.rotation.set(rotX, rotY, rotZ);
        rifle.scale.setScalar(Math.max(0.001, scale));
      }
    }

    // =========================================================================
    // 2. OBSIDIAN & GOLD RELIC PEDESTAL (Rises smoothly beneath resting rifle in Ch VIII)
    // =========================================================================
    const pedestal = pedestalRigRef.current;
    if (pedestal) {
      const enter8 = THREE.MathUtils.smoothstep(s8, 0.14, 0.56);
      const exit8 = THREE.MathUtils.smoothstep(s8, 0.76, 0.99);
      const presence = enter8 * (1 - exit8);
      pedestal.visible = presence > 0.005;

      if (pedestal.visible) {
        const px = 1.64 + exit8 * 2.5;
        const py = THREE.MathUtils.lerp(-1.8, -0.18, enter8);
        pedestal.position.set(px, py, 0.0);
        pedestal.rotation.set(0.14, -0.4, 0.0);
        pedestal.scale.setScalar(0.66 * (1 - exit8 * 0.35));
      }
    }

    // =========================================================================
    // 3. BAROQUE GOLD HEIRLOOM MIRROR (Chapter V)
    // =========================================================================
    const heirloom = heirloomRigRef.current;
    if (heirloom) {
      const enter5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.22);
      const exit5 = THREE.MathUtils.smoothstep(s5, 0.76, 0.99);
      const presence = enter5 * (1 - exit5);

      heirloom.visible = presence > 0.005;
      if (heirloom.visible) {
        const hx = THREE.MathUtils.lerp(-3.5, -1.36, enter5) - exit5 * 2.2;
        const hy = -0.06 + Math.sin(t * 0.45) * 0.03;
        const hz = 0.1;
        heirloom.position.set(hx, hy, hz);
        heirloom.rotation.set(0.04, 0.18 + Math.sin(t * 0.28) * 0.08 + (s5 - 0.5) * 0.7, 0.02);
        heirloom.scale.setScalar(THREE.MathUtils.lerp(0.62, 0.86, enter5) * (1 - exit5 * 0.35));
      }
    }

    // =========================================================================
    // 4. MOLECULAR-JEWELRY DNA DOUBLE HELIX (Chapters VII & IX, purely scroll-driven twist)
    // =========================================================================
    const helix = helixRigRef.current;
    if (helix) {
      const enter7 = THREE.MathUtils.smoothstep(s7, 0.05, 0.36);
      const exit7 = THREE.MathUtils.smoothstep(s7, 0.76, 0.99);
      const vis7 = enter7 * (1 - exit7);

      const enter9 = THREE.MathUtils.smoothstep(s9, 0.0, 0.32);
      const exit9 = THREE.MathUtils.smoothstep(s9, 0.74, 0.98);
      const vis9 = enter9 * (1 - exit9);

      const exit10 = 1 - THREE.MathUtils.smoothstep(s10, 0.0, 0.2);
      const presence = Math.max(vis7, vis9) * exit10;
      helix.visible = presence > 0.005;

      if (helix.visible) {
        const isCh9 = vis9 > vis7;
        const enter = isCh9 ? enter9 : enter7;
        const exit = isCh9 ? exit9 : exit7;

        const hx = THREE.MathUtils.lerp(-3.8, -1.86, enter) - exit * 2.4;
        const hy = Math.sin(t * 0.35) * 0.03;
        const hz = -0.15;

        // Ch VII locks rotation to vertical rifle; Ch IX rotates slowly with scroll progress
        const rotY = isCh9
          ? -0.35 + s9 * 1.35 + Math.sin(t * 0.22) * 0.04
          : 0.25 + s7 * 1.15 + Math.sin(t * 0.22) * 0.03;

        helix.position.set(hx, hy, hz);
        helix.rotation.set(0.04, rotY, 0.0);
        helix.scale.setScalar(THREE.MathUtils.lerp(0.58, 0.8, enter) * (1 - exit * 0.35));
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
      className="fixed inset-0 z-0 pointer-events-none"
      style={{
        background: [
          "radial-gradient(ellipse 36% 30% at 14% 12%, rgba(243, 206, 122, 0.22) 0%, rgba(243, 206, 122, 0) 68%)",
          "radial-gradient(ellipse 42% 36% at 88% 12%, rgba(232, 106, 23, 0.26) 0%, rgba(232, 106, 23, 0) 70%)",
          "radial-gradient(ellipse 34% 48% at 94% 52%, rgba(243, 206, 122, 0.22) 0%, rgba(243, 206, 122, 0) 66%)",
          "radial-gradient(ellipse 44% 40% at 20% 68%, rgba(212, 168, 83, 0.2) 0%, rgba(212, 168, 83, 0) 70%)",
          "radial-gradient(ellipse 44% 38% at 78% 72%, rgba(232, 106, 23, 0.18) 0%, rgba(232, 106, 23, 0) 70%)",
          "linear-gradient(128deg, rgba(243, 206, 122, 0.05) 0%, rgba(232, 106, 23, 0.02) 48%, rgba(243, 206, 122, 0.06) 100%)",
          "radial-gradient(ellipse 70% 64% at 50% 48%, #16100C 0%, #070504 76%)",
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
