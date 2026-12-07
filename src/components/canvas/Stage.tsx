"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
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

  // Low-frequency quantized opacity refs to avoid React re-renders;
  // we drive group scale/visibility directly in useFrame and only update material opacity via refs/props when needed.
  const [rifleOpacity] = useState(1);
  const [helixOpacity] = useState(1);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s3 = THREE.MathUtils.clamp(scrollStore.s3, 0, 1);
    const s4 = THREE.MathUtils.clamp(scrollStore.s4, 0, 1);
    const s5 = THREE.MathUtils.clamp(scrollStore.s5, 0, 1);
    const s6 = THREE.MathUtils.clamp(scrollStore.s6, 0, 1);
    const s7 = THREE.MathUtils.clamp(scrollStore.s7, 0, 1);

    // Subtle camera breathing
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
        // Default Chapter 4 center-stage position
        let rx = 0;
        let ry = -0.15 + Math.sin(t * 0.9) * 0.05;
        let rz = -0.2;
        let rotX = 0.08 + Math.sin(t * 0.5) * 0.03;
        let rotY = -0.18 + Math.sin(s4 * Math.PI) * 0.45;
        let rotZ = 0.04;
        let scale = THREE.MathUtils.lerp(0.6, 0.96, enter4);

        // Chapter 5: Glide left to -1.8, then past 50% drift inward to -0.45 overlapping the DNA helix
        if (s5 > 0.001) {
          const toLeft = THREE.MathUtils.smoothstep(s5, 0.0, 0.35);
          const toCenter = THREE.MathUtils.smoothstep(s5, 0.48, 0.92);
          rx = THREE.MathUtils.lerp(0, -1.8, toLeft);
          rx = THREE.MathUtils.lerp(rx, -0.45, toCenter);
          ry = THREE.MathUtils.lerp(-0.15, 0.05, toLeft) + Math.sin(t * 0.8) * 0.05;
          rz = THREE.MathUtils.lerp(-0.2, 0.25, toCenter);
          rotY = -0.18 + s5 * 1.15;
          rotZ = THREE.MathUtils.lerp(0.04, 0.24, toCenter);
          scale = THREE.MathUtils.lerp(0.96, 0.88, toLeft);
        }

        // Chapter 6: Tilt gently downward and settle into a resting horizontal plane ("place it back where it belongs")
        if (s6 > 0.001) {
          const settle = THREE.MathUtils.smoothstep(s6, 0.0, 0.65);
          rx = THREE.MathUtils.lerp(-0.45, -1.15, settle);
          ry = THREE.MathUtils.lerp(0.05, -1.35, settle);
          rz = THREE.MathUtils.lerp(0.25, -0.35, settle);
          rotX = THREE.MathUtils.lerp(0.08, 0.22, settle);
          rotY = THREE.MathUtils.lerp(0.97, 0.12, settle);
          rotZ = THREE.MathUtils.lerp(0.24, -0.02, settle);
          scale = THREE.MathUtils.lerp(0.88, 0.82, settle);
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
      // Subtle presence in Chapter 3 behind "Passed Down", recesses in Chapter 4, rises prominently in Chapters 5 & 6
      const ch3Presence =
        THREE.MathUtils.smoothstep(s3, 0.08, 0.35) * (1 - THREE.MathUtils.smoothstep(s4, 0.0, 0.18));
      const ch5Presence =
        THREE.MathUtils.smoothstep(s5, 0.0, 0.15) * (1 - THREE.MathUtils.smoothstep(s7, 0.05, 0.72));
      const presence = Math.max(ch3Presence * 0.62, ch5Presence);

      helix.visible = presence > 0.01;
      if (helix.visible) {
        let hx = 2.45;
        let hy = 0.0 + Math.sin(t * 0.7) * 0.08;
        let hz = -1.6;
        let rotZ = 0.14;
        let scale = 0.72 * presence;

        // Chapter 5: Glide to +1.8, then past 50% drift inward to +0.45 intersecting the rifle
        if (s5 > 0.001) {
          const enter5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.35);
          const toCenter = THREE.MathUtils.smoothstep(s5, 0.48, 0.92);
          hx = THREE.MathUtils.lerp(2.45, 1.8, enter5);
          hx = THREE.MathUtils.lerp(hx, 0.45, toCenter);
          hz = THREE.MathUtils.lerp(-1.6, -0.15, enter5);
          rotZ = THREE.MathUtils.lerp(0.14, -0.1, toCenter);
          scale = THREE.MathUtils.lerp(0.72, 0.88, enter5);
        }

        // Chapter 6: Upright, anchored, steadily rotating in place
        if (s6 > 0.001) {
          const anchor = THREE.MathUtils.smoothstep(s6, 0.0, 0.45);
          hx = THREE.MathUtils.lerp(0.45, 1.65, anchor);
          hy = Math.sin(t * 0.6) * 0.04;
          hz = THREE.MathUtils.lerp(-0.15, -0.4, anchor);
          rotZ = THREE.MathUtils.lerp(-0.1, 0.0, anchor);
          scale = 0.86;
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
      <fogExp2 attach="fog" args={["#050505", 0.085]} />

      {/* Dramatic museum gallery lighting rig: warm gold key, burnt-orange rim, subtle warm ambient */}
      <ambientLight intensity={0.45} color="#2B2218" />
      <directionalLight position={[4.5, 5.5, 5.0]} intensity={2.2} color="#F5D392" />
      <spotLight
        position={[-5.0, 4.2, -2.5]}
        angle={0.55}
        penumbra={0.8}
        intensity={4.5}
        color="#FF7F2A"
      />
      <pointLight position={[0, -3.5, 2.5]} intensity={1.1} color="#9E7830" distance={12} />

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
        camera={{ position: [0, 0, 6.4], fov: 38, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          alpha: false,
        }}
      >
        <SceneChoreography />
      </Canvas>
    </div>
  );
}
