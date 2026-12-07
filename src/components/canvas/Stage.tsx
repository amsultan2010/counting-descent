"use client";

import { useRef, useState } from "react";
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
    const s3 = THREE.MathUtils.clamp(scrollStore.s3, 0, 1);
    const s4 = THREE.MathUtils.clamp(scrollStore.s4, 0, 1);
    const s5 = THREE.MathUtils.clamp(scrollStore.s5, 0, 1);
    const s6 = THREE.MathUtils.clamp(scrollStore.s6, 0, 1);
    const s7 = THREE.MathUtils.clamp(scrollStore.s7, 0, 1);

    // Subtle cinema camera breathing
    state.camera.position.x = Math.sin(t * 0.22) * 0.08;
    state.camera.position.y = Math.cos(t * 0.18) * 0.06;
    state.camera.lookAt(0, 0, 0);

    // --- RIFLE RIG CHOREOGRAPHY (Chapters 4, 5, 6, 7) ---
    const rifle = rifleRigRef.current;
    if (rifle) {
      const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.12);
      const exit7 = 1 - THREE.MathUtils.smoothstep(s7, 0.05, 0.65);
      const isVisible = enter4 * exit7 > 0.01;
      rifle.visible = isVisible;

      if (isVisible) {
        let rx = 0;
        let ry = -0.18 + Math.sin(t * 0.9) * 0.05;
        let rz = -0.15;
        let rotX = 0.08 + Math.sin(t * 0.5) * 0.03;
        let rotY = -0.18 + Math.sin(s4 * Math.PI) * 0.45;
        let rotZ = 0.04;
        let scale = THREE.MathUtils.lerp(0.62, 0.98, enter4);

        // Chapter 5: Glide left to -1.8, then past 50% drift inward to -0.45 overlapping the DNA helix
        if (s5 > 0.001) {
          const toLeft = THREE.MathUtils.smoothstep(s5, 0.0, 0.35);
          const toCenter = THREE.MathUtils.smoothstep(s5, 0.48, 0.92);
          rx = THREE.MathUtils.lerp(0, -1.8, toLeft);
          rx = THREE.MathUtils.lerp(rx, -0.45, toCenter);
          ry = THREE.MathUtils.lerp(-0.18, 0.05, toLeft) + Math.sin(t * 0.8) * 0.05;
          rz = THREE.MathUtils.lerp(-0.15, 0.25, toCenter);
          rotY = -0.18 + s5 * 1.15;
          rotZ = THREE.MathUtils.lerp(0.04, 0.24, toCenter);
          scale = THREE.MathUtils.lerp(0.98, 0.9, toLeft);
        }

        // Chapter 6: Tilt gently downward and settle into a resting horizontal plane
        if (s6 > 0.001) {
          const settle = THREE.MathUtils.smoothstep(s6, 0.0, 0.65);
          rx = THREE.MathUtils.lerp(-0.45, -1.18, settle);
          ry = THREE.MathUtils.lerp(0.05, -1.35, settle);
          rz = THREE.MathUtils.lerp(0.25, -0.3, settle);
          rotX = THREE.MathUtils.lerp(0.08, 0.22, settle);
          rotY = THREE.MathUtils.lerp(0.97, 0.14, settle);
          rotZ = THREE.MathUtils.lerp(0.24, -0.02, settle);
          scale = THREE.MathUtils.lerp(0.9, 0.84, settle);
        }

        // Chapter 7: Drift gracefully backward into the ember horizon
        if (s7 > 0.001) {
          const drift = THREE.MathUtils.smoothstep(s7, 0.0, 0.85);
          ry += drift * 0.6;
          rz -= drift * 4.5;
          scale *= 1 - drift * 0.65;
        }

        rifle.position.set(rx, ry, rz);
        rifle.rotation.set(rotX, rotY, rotZ);
        rifle.scale.setScalar(Math.max(0.001, scale));
      }
    }

    // --- HELIX RIG CHOREOGRAPHY (Chapters 3, 5, 6, 7) ---
    const helix = helixRigRef.current;
    if (helix) {
      const ch3Presence =
        THREE.MathUtils.smoothstep(s3, 0.08, 0.35) * (1 - THREE.MathUtils.smoothstep(s4, 0.0, 0.18));
      const ch5Presence =
        THREE.MathUtils.smoothstep(s5, 0.0, 0.15) * (1 - THREE.MathUtils.smoothstep(s7, 0.05, 0.72));
      const presence = Math.max(ch3Presence * 0.58, ch5Presence);

      helix.visible = presence > 0.01;
      if (helix.visible) {
        let hx = 3.35;
        let hy = 0.0 + Math.sin(t * 0.7) * 0.08;
        let hz = -2.5;
        let rotZ = 0.12;
        let scale = 0.58 * presence;

        // Chapter 5: Glide to +1.8, then past 50% drift inward to +0.45 intersecting the rifle
        if (s5 > 0.001) {
          const enter5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.35);
          const toCenter = THREE.MathUtils.smoothstep(s5, 0.48, 0.92);
          hx = THREE.MathUtils.lerp(3.35, 1.85, enter5);
          hx = THREE.MathUtils.lerp(hx, 0.45, toCenter);
          hz = THREE.MathUtils.lerp(-2.5, -0.1, enter5);
          rotZ = THREE.MathUtils.lerp(0.12, -0.1, toCenter);
          scale = THREE.MathUtils.lerp(0.58, 0.9, enter5);
        }

        // Chapter 6: Upright, anchored, steadily rotating in place
        if (s6 > 0.001) {
          const anchor = THREE.MathUtils.smoothstep(s6, 0.0, 0.45);
          hx = THREE.MathUtils.lerp(0.45, 1.75, anchor);
          hy = Math.sin(t * 0.6) * 0.04;
          hz = THREE.MathUtils.lerp(-0.1, -0.35, anchor);
          rotZ = THREE.MathUtils.lerp(-0.1, 0.0, anchor);
          scale = 0.88;
        }

        // Chapter 7: Drift backward and fade into the serene ember horizon
        if (s7 > 0.001) {
          const drift = THREE.MathUtils.smoothstep(s7, 0.0, 0.85);
          hy += drift * 0.85;
          hz -= drift * 5.0;
          scale *= 1 - drift * 0.7;
        }

        helix.position.set(hx, hy, hz);
        helix.rotation.set(0.06, t * 0.35 + s5 * 2.1, rotZ);
        helix.scale.setScalar(Math.max(0.001, scale));
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fogExp2 attach="fog" args={["#050505", 0.072]} />

      {/* 100% procedural museum studio reflection environment (zero external HDRI fetches) */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFF3DC"
          position={[4, 5, 4]}
          scale={[6, 4, 1]}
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
          intensity={1.8}
          color="#E6BA62"
          position={[0, -4, 3]}
          scale={5}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Dramatic gallery key, ember rim, and soft warm fill */}
      <ambientLight intensity={0.55} color="#34291E" />
      <directionalLight position={[4.5, 5.5, 5.5]} intensity={2.6} color="#FFF0D0" />
      <spotLight
        position={[-5.2, 4.5, -2.0]}
        angle={0.58}
        penumbra={0.85}
        intensity={5.5}
        color="#FF7F2A"
      />
      <pointLight position={[2.0, -2.5, 3.2]} intensity={1.6} color="#E6BA62" distance={14} />

      <BookSculpture />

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
        camera={{ position: [0, 0, 6.4], fov: 38, near: 0.1, far: 42 }}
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
