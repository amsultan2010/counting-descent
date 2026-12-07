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
import EmberField from "./EmberField";

function SceneChoreography() {
  const rifleRigRef = useRef<THREE.Group>(null);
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

    // Calm cinema camera breath
    state.camera.position.x = Math.sin(t * 0.16) * 0.04;
    state.camera.position.y = Math.cos(t * 0.14) * 0.03;
    state.camera.lookAt(0, 0, 0);

    // =========================================================================
    // 1. RIFLE RIG CHOREOGRAPHY
    //    - Ch IV (s4): RIGHT half (x: +1.72) angled + taut disentangling silk threads
    //    - Ch V (s5): Exits smoothly so Heirloom Locket owns Ch V alone
    //    - Ch VI (s6): Re-enters RIGHT (x: +1.78) and rises UPRIGHT VERTICAL (rotZ -> PI/2)
    //    - Ch VII (s7): Glides LEFT (x: -1.68) VERTICAL STRAIGHT INSIDE THE DNA HELIX!
    //    - Ch VIII (s8): Glides RIGHT (x: +1.68) and lowers calmly to HORIZONTAL REST
    //    - Ch IX (s9): Exits smoothly so upright DNA Helix owns Ch IX alone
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
        let rotZ = 0.34; // Poised diagonal silhouette contained cleanly inside the right half!
        let scale = 0.76;

        if (vis4 > 0.01 && s6 < 0.001) {
          // Chapter IV: Strictly contained in right half (zero overlap with left text!)
          const enter = THREE.MathUtils.smoothstep(s4, 0.0, 0.18);
          const exit = THREE.MathUtils.smoothstep(s4, 0.86, 1.0);
          rx = THREE.MathUtils.lerp(3.6, 1.72, enter) + exit * 2.4;
          ry = 0.04 + Math.sin(t * 0.8) * 0.045;
          rz = -0.1;
          rotX = 0.1 + Math.sin(t * 0.45) * 0.025;
          rotY = -0.42 + s4 * 0.55;
          rotZ = 0.34;
          scale = THREE.MathUtils.lerp(0.62, 0.76, enter) * (1 - exit * 0.4);
        } else {
          // Chapter VI: Re-enters on RIGHT and rises smoothly to UPRIGHT VERTICAL
          const enter6 = THREE.MathUtils.smoothstep(s6, 0.0, 0.2);
          const standVertical = THREE.MathUtils.smoothstep(s6, 0.22, 0.85);
          rx = THREE.MathUtils.lerp(3.8, 1.78, enter6);
          ry = Math.sin(t * 0.7) * 0.04;
          rz = 0.0;
          rotX = 0.08;
          rotY = -0.35 + s6 * 0.65;
          rotZ = THREE.MathUtils.lerp(0.32, Math.PI / 2, standVertical);
          scale = THREE.MathUtils.lerp(0.65, 0.78, enter6);

          // Chapter VII: VERTICAL RIFLE glides cleanly to LEFT (x: -1.68) STRAIGHT INSIDE THE DNA HELIX!
          if (s7 > 0.001) {
            const toHelix = THREE.MathUtils.smoothstep(s7, 0.0, 0.32);
            rx = THREE.MathUtils.lerp(1.78, -1.68, toHelix);
            ry = Math.sin(t * 0.6) * 0.04;
            rz = 0.0;
            rotX = 0.04;
            rotY = t * 0.32 + s7 * 1.4; // Rotates harmoniously inside the DNA helix!
            rotZ = Math.PI / 2; // Perfectly vertical along the helix axis!
            scale = THREE.MathUtils.lerp(0.78, 0.72, toHelix);
          }

          // Chapter VIII: Glides RIGHT (x: +1.68) and lowers gently to a resting horizontal plane
          if (s8 > 0.001) {
            const settle = THREE.MathUtils.smoothstep(s8, 0.0, 0.42);
            const exit8 = THREE.MathUtils.smoothstep(s8, 0.85, 1.0);
            rx = THREE.MathUtils.lerp(-1.68, 1.68, settle) + exit8 * 2.6;
            ry = THREE.MathUtils.lerp(0.0, -0.32, settle);
            rz = 0.0;
            rotX = THREE.MathUtils.lerp(0.04, 0.16, settle);
            rotY = THREE.MathUtils.lerp(0.4, -0.38, settle);
            rotZ = THREE.MathUtils.lerp(Math.PI / 2, 0.02, settle); // Calm horizontal rest!
            scale = THREE.MathUtils.lerp(0.72, 0.78, settle) * (1 - exit8 * 0.45);
          }
        }

        rifle.position.set(rx, ry, rz);
        rifle.rotation.set(rotX, rotY, rotZ);
        rifle.scale.setScalar(Math.max(0.001, scale));
      }
    }

    // =========================================================================
    // 2. HEIRLOOM LOCKET RIG CHOREOGRAPHY (Dedicated to Chapter V: "Passed Down")
    // =========================================================================
    const heirloom = heirloomRigRef.current;
    if (heirloom) {
      const enter5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.18);
      const exit5 = THREE.MathUtils.smoothstep(s5, 0.84, 1.0);
      const presence = enter5 * (1 - exit5);

      heirloom.visible = presence > 0.01;
      if (heirloom.visible) {
        const hx = THREE.MathUtils.lerp(-3.8, -1.72, enter5) - exit5 * 2.2;
        const hy = 0.05 + Math.sin(t * 0.85) * 0.07;
        const hz = 0.15;
        heirloom.position.set(hx, hy, hz);
        heirloom.rotation.set(0.06, -0.25 + Math.sin(t * 0.45) * 0.24 + s5 * 0.6, 0.03);
        heirloom.scale.setScalar(THREE.MathUtils.lerp(0.65, 1.08, enter5) * (1 - exit5 * 0.4));
      }
    }

    // =========================================================================
    // 3. DNA DOUBLE HELIX RIG CHOREOGRAPHY
    //    - Ch VII (s7): Encases the VERTICAL RIFLE on the LEFT (x: -1.68)!
    //    - Ch VIII (s8): Quietly recesses so resting horizontal Rifle owns Ch VIII alone
    //    - Ch IX (s9): Stands tall, upright, and anchored on the LEFT (x: -1.68)!
    //    - Ch X (s10): Exits cleanly as Counting Descent book returns on the RIGHT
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

        const hx = THREE.MathUtils.lerp(-3.8, -1.68, enter) - exit * 2.4;
        const hy = Math.sin(t * 0.55) * 0.05;
        const hz = -0.15;

        helix.position.set(hx, hy, hz);
        // Rotates cleanly in sync around the vertical rifle in Chapter VII, and serenely alone in Chapter IX
        helix.rotation.set(0.04, t * 0.32 + (isCh9 ? s9 * 1.4 : s7 * 1.4), 0.0);
        helix.scale.setScalar(
          THREE.MathUtils.lerp(0.6, 0.84, enter) * (1 - exit * 0.45)
        );
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fogExp2 attach="fog" args={["#050505", 0.052]} />

      {/* Procedural museum gallery reflection environment */}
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
          intensity={3.0}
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

      {/* Directional raking light catches paper fibers, curved pages, carved walnut, brushed steel & gold */}
      <ambientLight intensity={0.68} color="#3D3124" />
      <directionalLight position={[4.2, 5.2, 5.8]} intensity={2.55} color="#FFF3DC" />
      <spotLight
        position={[-5.2, 4.4, -1.8]}
        angle={0.58}
        penumbra={0.85}
        intensity={5.0}
        color="#FF7F2A"
      />
      <pointLight position={[2.0, -2.0, 4.0]} intensity={1.45} color="#E6BA62" distance={15} />

      <Suspense fallback={null}>
        <BookSculpture />
      </Suspense>

      <group ref={rifleRigRef} visible={false}>
        <RifleSculpture />
        <DisentangleThreads />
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
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <SceneChoreography />
      </Canvas>
    </div>
  );
}
