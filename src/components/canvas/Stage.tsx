"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import {
  dampSmoothScroll,
  smoothScroll,
  smoothSlotProgress,
} from "@/lib/scrollStore";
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

interface FadeTargets {
  lights: { light: THREE.Light; baseIntensity: number }[];
  mats: { mat: THREE.Material & { opacity: number }; baseOpacity: number; baseDepthWrite: boolean }[];
}

// Pure scroll-scrubbed entrance & exit arc over a chapter's 0..1 scroll window.
function scrubArc(u: number, enterEnd: number, exitStart: number) {
  const enter = THREE.MathUtils.smoothstep(u, 0.0, enterEnd);
  const exit = THREE.MathUtils.smoothstep(u, exitStart, 1.0);
  const presence = enter * (1 - exit);
  return { enter, exit, presence, fade: Math.pow(presence, 1.3) };
}

// Build flat cached arrays of lights & fadeable materials ONCE per rig (zero per-frame traverse, zero transparent-flag toggling!)
function getFadeTargets(rig: THREE.Group): FadeTargets {
  const cached = rig.userData.fadeTargets as FadeTargets | undefined;
  if (cached) return cached;

  const lights: FadeTargets["lights"] = [];
  const mats: FadeTargets["mats"] = [];
  const seenMats = new Set<THREE.Material>();

  rig.traverse((obj) => {
    if ((obj as THREE.Light).isLight) {
      const light = obj as THREE.Light;
      lights.push({ light, baseIntensity: light.intensity });
      return;
    }

    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (let i = 0; i < list.length; i++) {
      const mat = list[i];
      if (!("opacity" in mat) || seenMats.has(mat)) continue;
      seenMats.add(mat);
      // Lock transparent=true once at cache time so opacity fades NEVER trigger WebGL shader/pipeline switches
      mat.transparent = true;
      mats.push({
        mat: mat as THREE.Material & { opacity: number },
        baseOpacity: mat.opacity,
        baseDepthWrite: mat.depthWrite,
      });
    }
  });

  const targets = { lights, mats };
  rig.userData.fadeTargets = targets;
  return targets;
}

// Ultra-fast O(k) fade update over cached flat arrays (zero allocations, zero graph traversal).
function applyRigFade(rig: THREE.Group, fade: number) {
  const clamped = THREE.MathUtils.clamp(fade, 0, 1);
  const prev = rig.userData.lastFade as number | undefined;
  if (prev !== undefined && Math.abs(prev - clamped) < 0.006 && (clamped === 1 || clamped < 0.994)) {
    return;
  }
  const fullyOpaque = clamped >= 0.994;
  rig.userData.lastFade = fullyOpaque ? 1 : clamped;

  const { lights, mats } = getFadeTargets(rig);
  const factor = fullyOpaque ? 1 : clamped;

  for (let i = 0; i < lights.length; i++) {
    lights[i].light.intensity = lights[i].baseIntensity * factor;
  }
  for (let i = 0; i < mats.length; i++) {
    const entry = mats[i];
    entry.mat.opacity = entry.baseOpacity * factor;
    entry.mat.depthWrite = fullyOpaque || clamped > 0.65 ? entry.baseDepthWrite : false;
  }
}

function SceneChoreography() {
  const { gl, scene, camera } = useThree();
  // Staggered idle pre-mount (0 -> 5) so initial Hero paint is instant, then every sculpture & shader
  // pre-compiles quietly in the background before the user ever scrolls to Chapters IV through VII.
  const [warmStage, setWarmStage] = useState(0);

  const signetsRigRef = useRef<THREE.Group>(null);
  const rifleRigRef = useRef<THREE.Group>(null);
  const pedestalRigRef = useRef<THREE.Group>(null);
  const heirloomMirrorRigRef = useRef<THREE.Group>(null);
  const heirloomLocketRigRef = useRef<THREE.Group>(null);
  const medallionRigRef = useRef<THREE.Group>(null);
  const colonnadeRigRef = useRef<THREE.Group>(null);
  const astrolabeRigRef = useRef<THREE.Group>(null);
  const helixRigRef = useRef<THREE.Group>(null);
  const helixContrastLightRef = useRef<THREE.PointLight>(null);
  const caesuraRigRef = useRef<THREE.Group>(null);
  const hourglassRigRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (warmStage >= 5) return;
    const delay = warmStage === 0 ? 180 : 140;
    const timer = window.setTimeout(() => {
      setWarmStage((s) => s + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [warmStage]);

  // Pre-compile WebGL shaders & upload textures for each newly mounted stage while invisible
  useEffect(() => {
    if (warmStage === 0) return;
    const stageRigs: (THREE.Group | null)[] =
      warmStage === 1
        ? [rifleRigRef.current, pedestalRigRef.current]
        : warmStage === 2
          ? [helixRigRef.current]
          : warmStage === 3
            ? [signetsRigRef.current, heirloomMirrorRigRef.current, heirloomLocketRigRef.current]
            : warmStage === 4
              ? [medallionRigRef.current, colonnadeRigRef.current, astrolabeRigRef.current]
              : [caesuraRigRef.current, hourglassRigRef.current];

    const rafId = window.requestAnimationFrame(() => {
      const prevVis: boolean[] = [];
      for (let i = 0; i < stageRigs.length; i++) {
        const rig = stageRigs[i];
        if (!rig) continue;
        getFadeTargets(rig);
        prevVis[i] = rig.visible;
        rig.visible = true;
      }
      gl.compile(scene, camera);
      for (let i = 0; i < stageRigs.length; i++) {
        const rig = stageRigs[i];
        if (!rig) continue;
        rig.visible = prevVis[i];
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [warmStage, gl, scene, camera]);

  useFrame((state, delta) => {
    // Weighted, silky museum follow locked 1:1 to slow Lenis scroll
    dampSmoothScroll(delta, 6.0);

    const t = state.clock.getElapsedTime();

    // Whisper-calm gallery camera breathing
    state.camera.position.x = Math.sin(t * 0.09) * 0.02;
    state.camera.position.y = Math.cos(t * 0.08) * 0.014;
    state.camera.lookAt(0, 0, 0);

    const s4 = smoothScroll.s4;
    const s5 = smoothScroll.s5;
    const s6 = smoothScroll.s6;
    const s7 = smoothScroll.s7;

    // Feed per-sculpture internal animation progress directly from Chapters IV, V, VI, VII
    smoothSlotProgress["ch4-signets"] = s4;
    smoothSlotProgress["ch4-rifle"] = s4;
    smoothSlotProgress["ch5-mirror"] = s4;
    smoothSlotProgress["ch5-locket"] = s4;
    smoothSlotProgress["ch6-medallion"] = s5;
    smoothSlotProgress["ch6-colonnade"] = s5;
    smoothSlotProgress["ch7-astrolabe"] = s5;
    smoothSlotProgress["ch7-helix"] = s5;
    smoothSlotProgress["ch8-caesura"] = s6;
    smoothSlotProgress["ch9-helix"] = s6;
    smoothSlotProgress["ch9-hourglass"] = s6;
    smoothSlotProgress["ch8-pedestal"] = s7;

    // --- CHAPTER IV: Core Idea I (Rifle + Disentangling Threads center, Signet Rings left, Mirror & Locket right) ---
    const a4 = scrubArc(s4, 0.14, 0.86);

    if (signetsRigRef.current) {
      const f = a4.fade * 0.72;
      signetsRigRef.current.visible = f > 0.015;
      if (signetsRigRef.current.visible) {
        const travel = THREE.MathUtils.smoothstep(s4, 0.08, 0.88);
        signetsRigRef.current.position.set(
          THREE.MathUtils.lerp(-3.4, -2.18, a4.enter) - a4.exit * 1.4,
          THREE.MathUtils.lerp(0.55, -0.35, travel) + Math.sin(t * 0.22) * 0.02,
          -1.45
        );
        signetsRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.16, -0.1, travel),
          THREE.MathUtils.lerp(-0.6, 1.15, travel) + t * 0.08,
          THREE.MathUtils.lerp(-0.08, 0.1, travel)
        );
        signetsRigRef.current.scale.setScalar(0.76);
        applyRigFade(signetsRigRef.current, f);
      }
    }

    if (heirloomMirrorRigRef.current) {
      const mirrorArc = scrubArc(s4, 0.14, 0.52);
      const f = mirrorArc.fade * 0.72;
      heirloomMirrorRigRef.current.visible = f > 0.015;
      if (heirloomMirrorRigRef.current.visible) {
        const sweep = THREE.MathUtils.smoothstep(s4, 0.04, 0.56);
        heirloomMirrorRigRef.current.position.set(
          THREE.MathUtils.lerp(3.5, 2.25, mirrorArc.enter) + mirrorArc.exit * 1.2,
          THREE.MathUtils.lerp(0.32, -0.24, sweep) + Math.sin(t * 0.22) * 0.02,
          -1.4
        );
        heirloomMirrorRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.18, -0.08, sweep),
          THREE.MathUtils.lerp(-0.55, 0.65, sweep),
          THREE.MathUtils.lerp(-0.12, 0.12, sweep)
        );
        heirloomMirrorRigRef.current.scale.setScalar(0.68);
        applyRigFade(heirloomMirrorRigRef.current, f);
      }
    }

    if (heirloomLocketRigRef.current) {
      const locketEnter = THREE.MathUtils.smoothstep(s4, 0.36, 0.56);
      const locketExit = THREE.MathUtils.smoothstep(s4, 0.84, 1.0);
      const f = Math.pow(locketEnter * (1 - locketExit), 1.3) * 0.78;
      heirloomLocketRigRef.current.visible = f > 0.015;
      if (heirloomLocketRigRef.current.visible) {
        const glide = THREE.MathUtils.smoothstep(s4, 0.38, 0.88);
        heirloomLocketRigRef.current.position.set(
          THREE.MathUtils.lerp(3.4, 2.2, locketEnter) + locketExit * 1.2,
          THREE.MathUtils.lerp(0.28, -0.22, glide) + Math.sin(t * 0.22) * 0.02,
          -1.35
        );
        heirloomLocketRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.14, -0.05, glide),
          THREE.MathUtils.lerp(0.55, -0.35, glide),
          THREE.MathUtils.lerp(0.08, -0.06, glide)
        );
        heirloomLocketRigRef.current.scale.setScalar(0.84);
        applyRigFade(heirloomLocketRigRef.current, f);
      }
    }

    // --- RIFLE + DISENTANGLING THREADS (Ch IV center unwind -> Ch V dissolve -> Ch VII settle on Pedestal) ---
    const rCh4 = a4.fade * 0.92;
    const rCh5 =
      THREE.MathUtils.smoothstep(s5, 0.0, 0.08) *
      (1 - THREE.MathUtils.smoothstep(s5, 0.22, 0.66)) *
      0.86;
    const rCh7 = THREE.MathUtils.smoothstep(s7, 0.1, 0.55) * 0.76;
    const rifleFade = Math.max(rCh4, rCh5, rCh7);

    if (rifleRigRef.current) {
      rifleRigRef.current.visible = rifleFade > 0.015;
      if (rifleRigRef.current.visible) {
        if (rCh7 >= rCh4 && rCh7 >= rCh5) {
          const settle = THREE.MathUtils.smoothstep(s7, 0.1, 0.52);
          const orbit = THREE.MathUtils.smoothstep(s7, 0.2, 0.85);
          rifleRigRef.current.position.set(
            THREE.MathUtils.lerp(-3.2, -1.95, settle),
            THREE.MathUtils.lerp(0.58, -0.08, settle),
            -1.35
          );
          rifleRigRef.current.rotation.set(
            0.14,
            THREE.MathUtils.lerp(0.85, 0.52, orbit),
            THREE.MathUtils.lerp(-0.22, 0.0, settle)
          );
          rifleRigRef.current.scale.setScalar(0.42);
        } else if (rCh5 >= rCh4) {
          const dissolve = THREE.MathUtils.smoothstep(s5, 0.04, 0.66);
          rifleRigRef.current.position.set(
            THREE.MathUtils.lerp(0.0, -1.25, dissolve),
            THREE.MathUtils.lerp(-0.1, 0.14, dissolve) + Math.sin(t * 0.22) * 0.016,
            THREE.MathUtils.lerp(-0.42, -2.35, dissolve)
          );
          rifleRigRef.current.rotation.set(
            0.06 + dissolve * 0.16,
            0.22 - dissolve * 0.78 + Math.sin(t * 0.18) * 0.04,
            0.08 + dissolve * 0.2
          );
          rifleRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.58, 0.38, dissolve));
        } else {
          const sweep = THREE.MathUtils.smoothstep(s4, 0.08, 0.86);
          rifleRigRef.current.position.set(
            0.0,
            THREE.MathUtils.lerp(0.24, -0.18, sweep) + Math.sin(t * 0.22) * 0.016,
            THREE.MathUtils.lerp(-0.78, -0.35, sweep)
          );
          rifleRigRef.current.rotation.set(
            THREE.MathUtils.lerp(0.2, 0.05, sweep),
            THREE.MathUtils.lerp(-0.88, 0.22, sweep),
            THREE.MathUtils.lerp(0.36, 0.06, sweep)
          );
          rifleRigRef.current.scale.setScalar(
            THREE.MathUtils.lerp(0.48, 0.6, a4.enter) * (1 - a4.exit * 0.25)
          );
        }
        applyRigFade(rifleRigRef.current, rifleFade);
      }
    }

    if (pedestalRigRef.current) {
      pedestalRigRef.current.visible = rCh7 > 0.015;
      if (pedestalRigRef.current.visible) {
        const settle = THREE.MathUtils.smoothstep(s7, 0.1, 0.52);
        const orbit = THREE.MathUtils.smoothstep(s7, 0.2, 0.85);
        pedestalRigRef.current.position.set(
          THREE.MathUtils.lerp(-3.2, -1.95, settle),
          THREE.MathUtils.lerp(-1.25, -0.18, settle),
          -1.35
        );
        pedestalRigRef.current.rotation.set(0.14, THREE.MathUtils.lerp(0.85, 0.52, orbit), 0.0);
        pedestalRigRef.current.scale.setScalar(0.42);
        applyRigFade(pedestalRigRef.current, rCh7);
      }
    }

    // --- CHAPTER V: Core Idea II (Medallion & Colonnade left, Astrolabe right, Rifle dissolving into DNA Helix center) ---
    if (medallionRigRef.current) {
      const mArc = scrubArc(s5, 0.14, 0.54);
      const f = mArc.fade * 0.72;
      medallionRigRef.current.visible = f > 0.015;
      if (medallionRigRef.current.visible) {
        const descend = THREE.MathUtils.smoothstep(s5, 0.04, 0.56);
        medallionRigRef.current.position.set(
          THREE.MathUtils.lerp(-3.5, -2.25, mArc.enter) - mArc.exit * 1.2,
          THREE.MathUtils.lerp(0.35, -0.4, descend) + Math.sin(t * 0.22) * 0.02,
          -1.45
        );
        medallionRigRef.current.rotation.set(
          THREE.MathUtils.lerp(-0.1, 0.14, descend),
          THREE.MathUtils.lerp(-0.75, 0.65, descend),
          THREE.MathUtils.lerp(0.14, -0.1, descend)
        );
        medallionRigRef.current.scale.setScalar(0.72);
        applyRigFade(medallionRigRef.current, f);
      }
    }

    if (colonnadeRigRef.current) {
      const cEnter = THREE.MathUtils.smoothstep(s5, 0.38, 0.58);
      const cExit = THREE.MathUtils.smoothstep(s5, 0.86, 1.0);
      const f = Math.pow(cEnter * (1 - cExit), 1.3) * 0.74;
      colonnadeRigRef.current.visible = f > 0.015;
      if (colonnadeRigRef.current.visible) {
        const orbit = THREE.MathUtils.smoothstep(s5, 0.4, 0.9);
        colonnadeRigRef.current.position.set(
          THREE.MathUtils.lerp(-3.4, -2.18, cEnter) - cExit * 1.2,
          THREE.MathUtils.lerp(-0.95, -0.52, cEnter) - orbit * 0.12,
          -1.5
        );
        colonnadeRigRef.current.rotation.set(
          THREE.MathUtils.lerp(-0.04, 0.24, orbit),
          THREE.MathUtils.lerp(-0.55, 0.65, orbit),
          0
        );
        colonnadeRigRef.current.scale.setScalar(0.6);
        applyRigFade(colonnadeRigRef.current, f);
      }
    }

    if (astrolabeRigRef.current) {
      const a5 = scrubArc(s5, 0.16, 0.86);
      const f = a5.fade * 0.74;
      astrolabeRigRef.current.visible = f > 0.015;
      if (astrolabeRigRef.current.visible) {
        const sweep = THREE.MathUtils.smoothstep(s5, 0.06, 0.88);
        astrolabeRigRef.current.position.set(
          THREE.MathUtils.lerp(3.5, 2.25, a5.enter) + a5.exit * 1.2,
          THREE.MathUtils.lerp(0.26, -0.24, sweep) + Math.sin(t * 0.2) * 0.02,
          -1.5
        );
        astrolabeRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.18, -0.1, sweep),
          THREE.MathUtils.lerp(-0.45, 0.85, sweep) + t * 0.1,
          THREE.MathUtils.lerp(-0.1, 0.1, sweep)
        );
        astrolabeRigRef.current.scale.setScalar(0.56);
        applyRigFade(astrolabeRigRef.current, f);
      }
    }

    // --- ROTATING DNA DOUBLE HELIX (Ch V emerge center -> Ch VI center showcase -> Ch VII right-rear balance) ---
    const hCh5 =
      THREE.MathUtils.smoothstep(s5, 0.2, 0.62) *
      (1 - THREE.MathUtils.smoothstep(s5, 0.92, 1.0)) *
      0.92;
    const hCh6 =
      THREE.MathUtils.smoothstep(s6, 0.0, 0.14) *
      (1 - THREE.MathUtils.smoothstep(s6, 0.86, 1.0)) *
      0.94;
    const hCh7 = THREE.MathUtils.smoothstep(s7, 0.14, 0.58) * 0.64;
    const helixFade = Math.max(hCh5, hCh6, hCh7);

    if (helixRigRef.current) {
      helixRigRef.current.visible = helixFade > 0.015;
      if (helixRigRef.current.visible) {
        if (hCh7 >= hCh6 && hCh7 >= hCh5) {
          const hx = THREE.MathUtils.lerp(3.5, 2.32, THREE.MathUtils.smoothstep(s7, 0.14, 0.58));
          helixRigRef.current.position.set(hx, 0.02 + Math.sin(t * 0.22) * 0.03, -1.65);
          helixRigRef.current.rotation.set(0.06, t * 0.24, -0.14);
          helixRigRef.current.scale.setScalar(0.6);
        } else if (hCh6 >= hCh5) {
          const flow = THREE.MathUtils.smoothstep(s6, 0.04, 0.92);
          helixRigRef.current.position.set(
            0.0,
            THREE.MathUtils.lerp(0.24, -0.24, flow) + Math.sin(t * 0.2) * 0.018,
            THREE.MathUtils.lerp(-0.72, -0.32, flow)
          );
          helixRigRef.current.rotation.set(
            THREE.MathUtils.lerp(0.1, -0.08, flow),
            -0.5 + flow * 4.8 + t * 0.22,
            THREE.MathUtils.lerp(0.2, -0.18, flow)
          );
          helixRigRef.current.scale.setScalar(0.74);
        } else {
          const emerge = THREE.MathUtils.smoothstep(s5, 0.2, 0.86);
          helixRigRef.current.position.set(
            THREE.MathUtils.lerp(1.1, 0.0, emerge),
            THREE.MathUtils.lerp(-0.26, 0.12, emerge) + Math.sin(t * 0.2) * 0.018,
            THREE.MathUtils.lerp(-2.2, -0.58, emerge)
          );
          helixRigRef.current.rotation.set(
            THREE.MathUtils.lerp(0.12, -0.06, emerge),
            -0.6 + emerge * 4.2 + t * 0.22,
            THREE.MathUtils.lerp(-0.16, 0.12, emerge)
          );
          helixRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.46, 0.72, emerge));
        }
        applyRigFade(helixRigRef.current, helixFade);
      }
    }

    if (helixContrastLightRef.current) {
      const contrastBoost =
        THREE.MathUtils.smoothstep(s5, 0.3, 0.85) * 0.7 +
        THREE.MathUtils.smoothstep(s6, 0.15, 0.85) * 0.9;
      helixContrastLightRef.current.intensity = (1.6 + contrastBoost * 3.2) * helixFade;
      const sweepAngle = (s5 + s6) * Math.PI * 2.5 + t * 0.25;
      helixContrastLightRef.current.position.set(
        Math.cos(sweepAngle) * 1.5,
        Math.sin(sweepAngle * 0.7) * 1.2,
        1.5
      );
    }

    // --- CHAPTER VI: Core Idea III (Caesura Monoliths fracturing left, Hourglass draining right, DNA Helix center) ---
    const a6 = scrubArc(s6, 0.14, 0.86);

    if (caesuraRigRef.current) {
      const f = a6.fade * 0.76;
      caesuraRigRef.current.visible = f > 0.015;
      if (caesuraRigRef.current.visible) {
        const sweep = THREE.MathUtils.smoothstep(s6, 0.08, 0.88);
        caesuraRigRef.current.position.set(
          THREE.MathUtils.lerp(-3.5, -2.22, a6.enter) - a6.exit * 1.2,
          THREE.MathUtils.lerp(0.22, -0.2, sweep) + Math.sin(t * 0.2) * 0.02,
          -1.45
        );
        caesuraRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.22, -0.04, sweep),
          THREE.MathUtils.lerp(-0.48, 0.36, sweep),
          0
        );
        caesuraRigRef.current.scale.setScalar(0.64);
        applyRigFade(caesuraRigRef.current, f);
      }
    }

    if (hourglassRigRef.current) {
      const f = a6.fade * 0.78;
      hourglassRigRef.current.visible = f > 0.015;
      if (hourglassRigRef.current.visible) {
        const flow = THREE.MathUtils.smoothstep(s6, 0.08, 0.88);
        hourglassRigRef.current.position.set(
          THREE.MathUtils.lerp(3.5, 2.25, a6.enter) + a6.exit * 1.2,
          THREE.MathUtils.lerp(0.26, -0.24, flow) + Math.sin(t * 0.2) * 0.02,
          -1.4
        );
        hourglassRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.14, -0.06, flow),
          THREE.MathUtils.lerp(-0.62, 0.85, flow),
          THREE.MathUtils.lerp(-0.16, 0.14, flow)
        );
        hourglassRigRef.current.scale.setScalar(0.84);
        applyRigFade(hourglassRigRef.current, f);
      }
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#070504", 0.042]} />

      {/* Procedural museum gallery reflection studio (64px PMREM is 4x faster to bake with identical metallic sheen) */}
      <Environment resolution={64}>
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

      {warmStage >= 1 && (
        <>
          <group ref={rifleRigRef} visible={false}>
            <RifleSculpture />
            <DisentangleThreads />
          </group>
          <group ref={pedestalRigRef} visible={false}>
            <RelicPedestal />
          </group>
        </>
      )}

      {warmStage >= 2 && (
        <group ref={helixRigRef} visible={false}>
          <pointLight ref={helixContrastLightRef} color="#FFAD4E" intensity={1.5} distance={6.0} />
          <HelixSculpture />
        </group>
      )}

      {warmStage >= 3 && (
        <>
          <group ref={signetsRigRef} visible={false}>
            <LineageSignetRings />
          </group>
          <group ref={heirloomMirrorRigRef} visible={false}>
            <HeirloomSculpture />
          </group>
          <group ref={heirloomLocketRigRef} visible={false}>
            <HeirloomConstellation />
          </group>
        </>
      )}

      {warmStage >= 4 && (
        <>
          <group ref={medallionRigRef} visible={false}>
            <AllegoryMedallion />
          </group>
          <group ref={colonnadeRigRef} visible={false}>
            <AllegoryColonnade />
          </group>
          <group ref={astrolabeRigRef} visible={false}>
            <ColonialAstrolabe />
          </group>
        </>
      )}

      {warmStage >= 5 && (
        <>
          <group ref={caesuraRigRef} visible={false}>
            <CaesuraBeams />
          </group>
          <group ref={hourglassRigRef} visible={false}>
            <EnjambedHourglass />
          </group>
        </>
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
