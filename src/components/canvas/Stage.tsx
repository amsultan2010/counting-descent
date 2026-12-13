"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import {
  dampSmoothScroll,
  scrollStore,
  smoothScroll,
  subscribeActiveChapter,
  subscribeJumpTargetChapter,
} from "@/lib/scrollStore";
import BookSculpture from "./BookSculpture";
import RifleSculpture from "./RifleSculpture";
import DisentangleThreads from "./DisentangleThreads";
import HelixSculpture from "./HelixSculpture";
import EmberField from "./EmberField";

// Smoothly fades all mesh materials and local lights inside a sculpture rig without per-frame allocations.
function applyRigFade(rig: THREE.Group, fade: number) {
  const clamped = THREE.MathUtils.clamp(fade, 0, 1);
  const prev = rig.userData.lastFade as number | undefined;
  if (prev !== undefined && Math.abs(prev - clamped) < 0.004 && (clamped === 1 || clamped < 0.995)) {
    return;
  }
  const fullyOpaque = clamped >= 0.995;
  rig.userData.lastFade = fullyOpaque ? 1 : clamped;

  rig.traverse((obj) => {
    if ((obj as THREE.Light).isLight) {
      const light = obj as THREE.Light;
      if (light.userData.baseIntensity === undefined) {
        light.userData.baseIntensity = light.intensity;
      }
      light.intensity = (light.userData.baseIntensity as number) * (fullyOpaque ? 1 : clamped);
      return;
    }

    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (let i = 0; i < mats.length; i++) {
      const mat = mats[i];
      if (!("opacity" in mat)) continue;
      if (mat.userData.baseOpacity === undefined) {
        mat.userData.baseOpacity = mat.opacity;
        mat.userData.baseTransparent = mat.transparent;
        mat.userData.baseDepthWrite = mat.depthWrite;
      }
      const baseOpacity = mat.userData.baseOpacity as number;
      const baseTransparent = mat.userData.baseTransparent as boolean;
      const baseDepthWrite = mat.userData.baseDepthWrite as boolean;

      if (fullyOpaque) {
        mat.opacity = baseOpacity;
        mat.transparent = baseTransparent;
        mat.depthWrite = baseDepthWrite;
      } else {
        mat.opacity = baseOpacity * clamped;
        mat.transparent = true;
        mat.depthWrite = clamped > 0.65 ? baseDepthWrite : false;
      }
    }
  });
}

function SceneChoreography() {
  const [activeChapter, setActiveChapter] = useState<number>(scrollStore.activeChapter);
  const [jumpTarget, setJumpTarget] = useState<number | null>(scrollStore.jumpTargetChapter);

  useEffect(() => {
    const unsubChapter = subscribeActiveChapter(setActiveChapter);
    const unsubJump = subscribeJumpTargetChapter(setJumpTarget);
    return () => {
      unsubChapter();
      unsubJump();
    };
  }, []);

  const nearChapters = (targets: number[]) =>
    targets.some(
      (target) =>
        Math.abs(activeChapter - target) <= 1 ||
        (jumpTarget !== null && Math.abs(jumpTarget - target) <= 1)
    );

  const mountRifle = nearChapters([2, 4, 5, 7]);
  const mountHelix = nearChapters([2, 5, 6, 7]);

  const rifleRigRef = useRef<THREE.Group>(null);
  const helixRigRef = useRef<THREE.Group>(null);
  const helixContrastLightRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    // Weighted, silky museum follow locked 1:1 to slow Lenis scroll
    dampSmoothScroll(delta, 6.0);

    const t = state.clock.getElapsedTime();

    // Whisper-calm gallery camera breathing
    state.camera.position.x = Math.sin(t * 0.09) * 0.02;
    state.camera.position.y = Math.cos(t * 0.08) * 0.014;
    state.camera.lookAt(0, 0, 0);

    const s2 = smoothScroll.s2;
    const s4 = smoothScroll.s4;
    const s5 = smoothScroll.s5;
    const s6 = smoothScroll.s6;
    const s7 = smoothScroll.s7;

    // 1. Rifle + Disentangling Threads choreography:
    //    Ch II (left axis preview) -> Ch IV (center axis unwind) -> Ch V (dissolve out) -> Ch VII (left-rear balance)
    const rCh2 =
      THREE.MathUtils.smoothstep(s2, 0.04, 0.24) *
      (1 - THREE.MathUtils.smoothstep(s2, 0.78, 0.98)) *
      0.72;
    const rCh4 =
      THREE.MathUtils.smoothstep(s4, 0.02, 0.16) *
      (1 - THREE.MathUtils.smoothstep(s4, 0.88, 1.0)) *
      0.86;
    const rCh5 =
      THREE.MathUtils.smoothstep(s5, 0.0, 0.08) *
      (1 - THREE.MathUtils.smoothstep(s5, 0.22, 0.68)) *
      0.82;
    const rCh7 = THREE.MathUtils.smoothstep(s7, 0.12, 0.55) * 0.52;

    const rifleFade = Math.max(rCh2, rCh4, rCh5, rCh7);

    if (rifleRigRef.current) {
      rifleRigRef.current.visible = rifleFade > 0.015;
      if (rifleRigRef.current.visible) {
        if (rCh7 >= rCh4 && rCh7 >= rCh5 && rCh7 >= rCh2) {
          // Chapter VII: quiet left-rear accent balancing the returning book and DNA helix
          const rx = THREE.MathUtils.lerp(-3.2, -2.05, THREE.MathUtils.smoothstep(s7, 0.12, 0.55));
          const ry = -0.15 + Math.sin(t * 0.25) * 0.03;
          const rz = -1.65;
          rifleRigRef.current.position.set(rx, ry, rz);
          rifleRigRef.current.rotation.set(0.12, 0.55 + Math.sin(t * 0.18) * 0.06, 0.22);
          rifleRigRef.current.scale.setScalar(0.42);
        } else if (rCh5 >= rCh4 && rCh5 >= rCh2) {
          // Chapter V: center-axis rifle dissolving gently back into depth as helix emerges
          const dissolve = THREE.MathUtils.smoothstep(s5, 0.05, 0.68);
          rifleRigRef.current.position.set(
            THREE.MathUtils.lerp(0.0, -0.75, dissolve),
            -0.06 + Math.sin(t * 0.22) * 0.02 + dissolve * 0.18,
            THREE.MathUtils.lerp(-0.55, -2.4, dissolve)
          );
          rifleRigRef.current.rotation.set(
            0.08 + dissolve * 0.14,
            0.12 - dissolve * 0.65 + Math.sin(t * 0.18) * 0.05,
            0.08 + dissolve * 0.18
          );
          rifleRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.56, 0.38, dissolve));
        } else if (rCh4 >= rCh2) {
          // Chapter IV: center-axis rifle anchored subtly behind Core Idea I spread
          const sweep = THREE.MathUtils.smoothstep(s4, 0.08, 0.88);
          rifleRigRef.current.position.set(
            0.0,
            THREE.MathUtils.lerp(0.12, -0.12, sweep) + Math.sin(t * 0.22) * 0.02,
            THREE.MathUtils.lerp(-0.85, -0.45, sweep)
          );
          rifleRigRef.current.rotation.set(
            THREE.MathUtils.lerp(0.16, 0.06, sweep),
            THREE.MathUtils.lerp(-0.55, 0.22, sweep) + Math.sin(t * 0.16) * 0.04,
            THREE.MathUtils.lerp(0.24, 0.08, sweep)
          );
          rifleRigRef.current.scale.setScalar(0.56);
        } else {
          // Chapter II: left-axis preview introducing the external motif
          const enter2 = THREE.MathUtils.smoothstep(s2, 0.04, 0.35);
          rifleRigRef.current.position.set(
            THREE.MathUtils.lerp(-3.4, -2.15, enter2),
            0.04 + Math.sin(t * 0.24) * 0.03,
            -1.2
          );
          rifleRigRef.current.rotation.set(0.14, 0.48 + Math.sin(t * 0.16) * 0.06, 0.28);
          rifleRigRef.current.scale.setScalar(0.45);
        }
        applyRigFade(rifleRigRef.current, rifleFade);
      }
    }

    // 2. Rotating DNA Double Helix choreography:
    //    Ch II (right axis hint) -> Ch V (emerges center axis) -> Ch VI (center axis showcase) -> Ch VII (far-right balance)
    const hCh2 =
      THREE.MathUtils.smoothstep(s2, 0.06, 0.28) *
      (1 - THREE.MathUtils.smoothstep(s2, 0.78, 0.98)) *
      0.68;
    const hCh5 =
      THREE.MathUtils.smoothstep(s5, 0.22, 0.65) *
      (1 - THREE.MathUtils.smoothstep(s5, 0.92, 1.0)) *
      0.86;
    const hCh6 =
      THREE.MathUtils.smoothstep(s6, 0.0, 0.14) *
      (1 - THREE.MathUtils.smoothstep(s6, 0.86, 1.0)) *
      0.9;
    const hCh7 = THREE.MathUtils.smoothstep(s7, 0.14, 0.58) * 0.56;

    const helixFade = Math.max(hCh2, hCh5, hCh6, hCh7);

    if (helixRigRef.current) {
      helixRigRef.current.visible = helixFade > 0.015;
      if (helixRigRef.current.visible) {
        if (hCh7 >= hCh6 && hCh7 >= hCh5 && hCh7 >= hCh2) {
          // Chapter VII: quiet right-rear balance behind the returning book
          const hx = THREE.MathUtils.lerp(3.4, 2.35, THREE.MathUtils.smoothstep(s7, 0.14, 0.58));
          helixRigRef.current.position.set(hx, 0.02 + Math.sin(t * 0.22) * 0.03, -1.75);
          helixRigRef.current.rotation.set(0.06, t * 0.22, -0.14);
          helixRigRef.current.scale.setScalar(0.58);
        } else if (hCh6 >= hCh5 && hCh6 >= hCh2) {
          // Chapter VI: rotating DNA helix subtly anchored behind Core Idea III spread
          const flow = THREE.MathUtils.smoothstep(s6, 0.04, 0.92);
          helixRigRef.current.position.set(
            0.0,
            THREE.MathUtils.lerp(0.16, -0.16, flow) + Math.sin(t * 0.2) * 0.02,
            THREE.MathUtils.lerp(-0.75, -0.45, flow)
          );
          helixRigRef.current.rotation.set(
            0.06,
            flow * 3.8 + t * 0.26,
            THREE.MathUtils.lerp(0.16, -0.14, flow)
          );
          helixRigRef.current.scale.setScalar(0.72);
        } else if (hCh5 >= hCh2) {
          // Chapter V: DNA helix emerging into center axis as rifle threads dissolve
          const emerge = THREE.MathUtils.smoothstep(s5, 0.22, 0.85);
          helixRigRef.current.position.set(
            THREE.MathUtils.lerp(0.85, 0.0, emerge),
            THREE.MathUtils.lerp(-0.22, 0.06, emerge) + Math.sin(t * 0.2) * 0.02,
            THREE.MathUtils.lerp(-2.2, -0.68, emerge)
          );
          helixRigRef.current.rotation.set(
            0.08,
            emerge * 3.2 + t * 0.26,
            THREE.MathUtils.lerp(-0.18, 0.12, emerge)
          );
          helixRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.48, 0.7, emerge));
        } else {
          // Chapter II: right-axis hint introducing the internal biological motif
          const enter2 = THREE.MathUtils.smoothstep(s2, 0.06, 0.36);
          helixRigRef.current.position.set(
            THREE.MathUtils.lerp(3.5, 2.25, enter2),
            0.02 + Math.sin(t * 0.24) * 0.03,
            -1.35
          );
          helixRigRef.current.rotation.set(0.08, t * 0.24, -0.16);
          helixRigRef.current.scale.setScalar(0.56);
        }
        applyRigFade(helixRigRef.current, helixFade);
      }
    }

    if (helixContrastLightRef.current) {
      helixContrastLightRef.current.intensity = 2.6 * helixFade;
      const sweepAngle = t * 0.28;
      helixContrastLightRef.current.position.set(
        Math.cos(sweepAngle) * 1.5,
        Math.sin(sweepAngle * 0.7) * 1.2,
        1.5
      );
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#070504", 0.042]} />

      {/* Procedural museum gallery reflection studio */}
      <Environment resolution={128}>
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

      {mountRifle && (
        <group ref={rifleRigRef} visible={false}>
          <RifleSculpture />
          <DisentangleThreads />
        </group>
      )}

      {mountHelix && (
        <group ref={helixRigRef} visible={false}>
          <pointLight ref={helixContrastLightRef} color="#FFAD4E" intensity={1.5} distance={6.0} />
          <HelixSculpture />
        </group>
      )}

      <EmberField />
    </>
  );
}

export default function Stage() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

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
        frameloop={hidden ? "never" : "always"}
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
