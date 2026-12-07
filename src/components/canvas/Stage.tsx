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

    // Subtle gallery camera breathing
    state.camera.position.x = Math.sin(t * 0.18) * 0.045;
    state.camera.position.y = Math.cos(t * 0.15) * 0.035;
    state.camera.lookAt(0, 0, 0);

    // --- RIFLE RIG CHOREOGRAPHY (Chapters 4, 5, 6, 7) ---
    const rifle = rifleRigRef.current;
    if (rifle) {
      const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.12);
      const exit7 = 1 - THREE.MathUtils.smoothstep(s7, 0.02, 0.5);
      const isVisible = enter4 * exit7 > 0.01;
      rifle.visible = isVisible;

      if (isVisible) {
        // Chapter 4: Unobstructed RIGHT 52% gallery pedestal (text owns clean black LEFT 46%)
        let rx = THREE.MathUtils.lerp(3.4, 1.7, enter4);
        let ry = 0.05 + Math.sin(t * 0.8) * 0.05;
        let rz = 0.25;
        let rotX = 0.1 + Math.sin(t * 0.45) * 0.025;
        let rotY = -0.45 + Math.sin(s4 * Math.PI) * 0.52;
        let rotZ = 0.14;
        let scale = THREE.MathUtils.lerp(0.75, 1.05, enter4);

        // Chapter 5: Beat 2 stays RIGHT while Beat 2 text is LEFT; Beat 3 sweeps LEFT while Beat 3 text flips RIGHT!
        if (s5 > 0.001) {
          const shiftRight = THREE.MathUtils.smoothstep(s5, 0.0, 0.28);
          const flipLeft = THREE.MathUtils.smoothstep(s5, 0.54, 0.82);
          rx = THREE.MathUtils.lerp(1.7, 1.55, shiftRight);
          rx = THREE.MathUtils.lerp(rx, -1.65, flipLeft);
          ry = THREE.MathUtils.lerp(0.05, 0.2, flipLeft) + Math.sin(t * 0.75) * 0.04;
          rz = THREE.MathUtils.lerp(0.25, 0.35, flipLeft);
          rotY = -0.45 + s5 * 1.15;
          rotZ = THREE.MathUtils.lerp(0.14, 0.22, flipLeft);
          scale = THREE.MathUtils.lerp(1.05, 0.96, shiftRight);
        }

        // Chapter 6: Settles calmly onto a horizontal resting plane on the LEFT (text owns clean black RIGHT 50%)
        if (s6 > 0.001) {
          const settle = THREE.MathUtils.smoothstep(s6, 0.0, 0.55);
          rx = THREE.MathUtils.lerp(-1.65, -1.85, settle);
          ry = THREE.MathUtils.lerp(0.2, -1.15, settle);
          rz = THREE.MathUtils.lerp(0.35, 0.05, settle);
          rotX = THREE.MathUtils.lerp(0.1, 0.16, settle);
          rotY = THREE.MathUtils.lerp(0.7, 0.26, settle);
          rotZ = THREE.MathUtils.lerp(0.22, -0.01, settle);
          scale = THREE.MathUtils.lerp(0.96, 0.9, settle);
        }

        // Chapter 7: Exit cleanly left
        if (s7 > 0.001) {
          const drift = THREE.MathUtils.smoothstep(s7, 0.0, 0.65);
          rx -= drift * 2.2;
          rz -= drift * 4.0;
          scale *= 1 - drift * 0.75;
        }

        rifle.position.set(rx, ry, rz);
        rifle.rotation.set(rotX, rotY, rotZ);
        rifle.scale.setScalar(Math.max(0.001, scale));
      }
    }

    // --- HELIX RIG CHOREOGRAPHY (Chapters 5, 6, 7) ---
    const helix = helixRigRef.current;
    if (helix) {
      const enter5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.18);
      const exit7 = 1 - THREE.MathUtils.smoothstep(s7, 0.02, 0.55);
      const presence = enter5 * exit7;

      helix.visible = presence > 0.01;
      if (helix.visible) {
        // Chapter 5: Enters RIGHT beside Rifle in Beat 2, then sweeps LEFT to interlock with Rifle in Beat 3!
        const flipLeft = THREE.MathUtils.smoothstep(s5, 0.54, 0.84);
        let hx = THREE.MathUtils.lerp(3.4, 2.05, enter5);
        hx = THREE.MathUtils.lerp(hx, -1.55, flipLeft);
        let hy = Math.sin(t * 0.6) * 0.06;
        let hz = THREE.MathUtils.lerp(-1.2, -0.05, enter5);
        let rotZ = THREE.MathUtils.lerp(0.14, -0.08, flipLeft);
        let scale = THREE.MathUtils.lerp(0.65, 1.0, enter5);

        // Chapter 6: Anchored upright on the LEFT (clear of RIGHT editorial column)
        if (s6 > 0.001) {
          const anchor = THREE.MathUtils.smoothstep(s6, 0.0, 0.45);
          hx = THREE.MathUtils.lerp(-1.55, -1.7, anchor);
          hy = THREE.MathUtils.lerp(0, 0.25, anchor) + Math.sin(t * 0.55) * 0.04;
          hz = THREE.MathUtils.lerp(-0.05, -0.25, anchor);
          rotZ = THREE.MathUtils.lerp(-0.08, 0.0, anchor);
          scale = THREE.MathUtils.lerp(1.0, 0.94, anchor);
        }

        // Chapter 7: Exit cleanly
        if (s7 > 0.001) {
          const drift = THREE.MathUtils.smoothstep(s7, 0.0, 0.65);
          hx -= drift * 1.8;
          hz -= drift * 4.5;
          scale *= 1 - drift * 0.78;
        }

        helix.position.set(hx, hy, hz);
        helix.rotation.set(0.04, t * 0.32 + s5 * 2.1, rotZ);
        helix.scale.setScalar(Math.max(0.001, scale));
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fogExp2 attach="fog" args={["#050505", 0.055]} />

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
          intensity={3.2}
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
      <ambientLight intensity={0.72} color="#403326" />
      <directionalLight position={[3.5, 5.5, 6.5]} intensity={2.45} color="#FFF4DE" />
      <spotLight
        position={[-5.2, 4.5, -1.8]}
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
          toneMappingExposure: 1.08,
        }}
      >
        <SceneChoreography />
      </Canvas>
    </div>
  );
}
