"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";
import BookSculpture from "./BookSculpture";
import RifleSculpture from "./RifleSculpture";
import DisentangleThreads from "./DisentangleThreads";
import HelixSculpture from "./HelixSculpture";
import EmberField from "./EmberField";

function SceneChoreography() {
  const rifleRigRef = useRef<THREE.Group>(null);
  const helixRigRef = useRef<THREE.Group>(null);

  const [rifleOpacity] = useState(1);
  const [helixOpacity] = useState(1);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s4 = THREE.MathUtils.clamp(scrollStore.s4, 0, 1);
    const s5 = THREE.MathUtils.clamp(scrollStore.s5, 0, 1);
    const s6 = THREE.MathUtils.clamp(scrollStore.s6, 0, 1);
    const s7 = THREE.MathUtils.clamp(scrollStore.s7, 0, 1);

    // Subtle cinema camera breathing
    state.camera.position.x = Math.sin(t * 0.2) * 0.06;
    state.camera.position.y = Math.cos(t * 0.16) * 0.05;
    state.camera.lookAt(0, 0, 0);

    // --- RIFLE RIG CHOREOGRAPHY (Chapters 4, 5, 6, 7) ---
    const rifle = rifleRigRef.current;
    if (rifle) {
      const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.12);
      const exit7 = 1 - THREE.MathUtils.smoothstep(s7, 0.02, 0.55);
      const isVisible = enter4 * exit7 > 0.01;
      rifle.visible = isVisible;

      if (isVisible) {
        // Chapter 4: HUGE hero Rifle on the RIGHT half of the screen (text sits cleanly on the LEFT!)
        let rx = THREE.MathUtils.lerp(3.2, 1.35, enter4);
        let ry = 0.05 + Math.sin(t * 0.85) * 0.06;
        let rz = 0.35;
        let rotX = 0.1 + Math.sin(t * 0.5) * 0.03;
        let rotY = -0.35 + Math.sin(s4 * Math.PI) * 0.55;
        let rotZ = 0.12;
        let scale = THREE.MathUtils.lerp(0.75, 1.15, enter4);

        // Chapter 5: Sweeps dramatically into opposition on the LEFT, then locks with the DNA Helix!
        if (s5 > 0.001) {
          const toOppose = THREE.MathUtils.smoothstep(s5, 0.0, 0.35);
          const toInterlock = THREE.MathUtils.smoothstep(s5, 0.48, 0.92);
          rx = THREE.MathUtils.lerp(1.35, -1.65, toOppose);
          rx = THREE.MathUtils.lerp(rx, -0.35, toInterlock);
          ry = THREE.MathUtils.lerp(0.05, 0.18, toOppose) + Math.sin(t * 0.8) * 0.05;
          rz = THREE.MathUtils.lerp(0.35, 0.45, toInterlock);
          rotY = -0.35 + s5 * 1.25;
          rotZ = THREE.MathUtils.lerp(0.12, 0.28, toInterlock);
          scale = THREE.MathUtils.lerp(1.15, 1.05, toOppose);
        }

        // Chapter 6: Settles calmly onto a resting horizontal plane on the LEFT (text flips to RIGHT!)
        if (s6 > 0.001) {
          const settle = THREE.MathUtils.smoothstep(s6, 0.0, 0.6);
          rx = THREE.MathUtils.lerp(-0.35, -1.65, settle);
          ry = THREE.MathUtils.lerp(0.18, -1.15, settle);
          rz = THREE.MathUtils.lerp(0.45, 0.1, settle);
          rotX = THREE.MathUtils.lerp(0.1, 0.18, settle);
          rotY = THREE.MathUtils.lerp(0.9, 0.22, settle);
          rotZ = THREE.MathUtils.lerp(0.28, -0.02, settle);
          scale = THREE.MathUtils.lerp(1.05, 0.96, settle);
        }

        // Chapter 7: Drift smoothly out
        if (s7 > 0.001) {
          const drift = THREE.MathUtils.smoothstep(s7, 0.0, 0.7);
          rx -= drift * 1.5;
          rz -= drift * 4.5;
          scale *= 1 - drift * 0.75;
        }

        rifle.position.set(rx, ry, rz);
        rifle.rotation.set(rotX, rotY, rotZ);
        rifle.scale.setScalar(Math.max(0.001, scale));
      }
    }

    // --- HELIX RIG CHOREOGRAPHY (Chapters 5, 6, 7 — completely clear of open-book Chapters II & III!) ---
    const helix = helixRigRef.current;
    if (helix) {
      const enter5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.16);
      const exit7 = 1 - THREE.MathUtils.smoothstep(s7, 0.02, 0.6);
      const presence = enter5 * exit7;

      helix.visible = presence > 0.01;
      if (helix.visible) {
        // Chapter 5: Massive DNA Double Helix enters on the RIGHT, then drifts inward to intersect the Rifle
        const toCenter = THREE.MathUtils.smoothstep(s5, 0.48, 0.92);
        let hx = THREE.MathUtils.lerp(3.4, 1.85, enter5);
        hx = THREE.MathUtils.lerp(hx, 0.55, toCenter);
        let hy = Math.sin(t * 0.65) * 0.07;
        let hz = THREE.MathUtils.lerp(-1.2, 0.05, enter5);
        let rotZ = THREE.MathUtils.lerp(0.16, -0.1, toCenter);
        let scale = THREE.MathUtils.lerp(0.65, 1.08, enter5);

        // Chapter 6: Anchored upright on the LEFT-CENTER (leaving RIGHT half completely clear for Liquid Glass text!)
        if (s6 > 0.001) {
          const anchor = THREE.MathUtils.smoothstep(s6, 0.0, 0.5);
          hx = THREE.MathUtils.lerp(0.55, -1.55, anchor);
          hy = THREE.MathUtils.lerp(0, 0.15, anchor) + Math.sin(t * 0.55) * 0.05;
          hz = THREE.MathUtils.lerp(0.05, -0.2, anchor);
          rotZ = THREE.MathUtils.lerp(-0.1, 0.0, anchor);
          scale = THREE.MathUtils.lerp(1.08, 0.98, anchor);
        }

        // Chapter 7: Drift gracefully away as the book returns
        if (s7 > 0.001) {
          const drift = THREE.MathUtils.smoothstep(s7, 0.0, 0.72);
          hy += drift * 0.9;
          hz -= drift * 5.0;
          scale *= 1 - drift * 0.78;
        }

        helix.position.set(hx, hy, hz);
        helix.rotation.set(0.05, t * 0.34 + s5 * 2.2, rotZ);
        helix.scale.setScalar(Math.max(0.001, scale));
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fogExp2 attach="fog" args={["#050505", 0.062]} />

      {/* Procedural museum studio reflection environment */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFF5E2"
          position={[4, 5, 5]}
          scale={[7, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#FF8A38"
          position={[-6, 2, -2]}
          scale={[5, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.0}
          color="#E6BA62"
          position={[0, -4, 3]}
          scale={6}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Gallery key light, warm ember rim, and soft fill */}
      <ambientLight intensity={0.62} color="#3B2E22" />
      <directionalLight position={[4.5, 5.5, 6.0]} intensity={2.7} color="#FFF2D8" />
      <spotLight
        position={[-5.2, 4.5, -1.8]}
        angle={0.58}
        penumbra={0.85}
        intensity={5.5}
        color="#FF7F2A"
      />
      <pointLight position={[2.2, -2.0, 3.8]} intensity={1.7} color="#E6BA62" distance={15} />

      <Suspense fallback={null}>
        <BookSculpture />
      </Suspense>

      <group ref={rifleRigRef} visible={false}>
        <RifleSculpture opacity={rifleOpacity} />
        <DisentangleThreads />
      </group>

      <group ref={helixRigRef} visible={false}>
        <HelixSculpture opacity={helixOpacity} />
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
        background:
          "radial-gradient(ellipse 68% 62% at 54% 48%, #0A0908 0%, #050505 72%)",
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
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <SceneChoreography />
      </Canvas>
    </div>
  );
}
