"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import {
  dampSmoothScroll,
  scrollStore,
  smoothSlotProgress,
  subscribeActiveChapter,
  subscribeJumpTargetChapter,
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

// Pure scroll-scrubbed entrance & exit arc over a slot's exact 0..1 DOM scroll window.
function scrubArc(u: number, enterEnd: number, exitStart: number) {
  const enter = THREE.MathUtils.smoothstep(u, 0.0, enterEnd);
  const exit = THREE.MathUtils.smoothstep(u, exitStart, 1.0);
  const presence = enter * (1 - exit);
  return { enter, exit, presence, fade: Math.pow(presence, 1.35) };
}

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

  const nearChapter = (target: number) =>
    Math.abs(activeChapter - target) <= 1 ||
    (jumpTarget !== null && Math.abs(jumpTarget - target) <= 1);

  const mountBook =
    activeChapter <= 3 ||
    activeChapter >= 9 ||
    (jumpTarget !== null && (jumpTarget <= 3 || jumpTarget >= 9));
  const mountSignets = nearChapter(4);
  const mountRifle = nearChapter(4) || nearChapter(8);
  const mountPedestal = nearChapter(8);
  const mountMirror = nearChapter(5);
  const mountLocket = nearChapter(5);
  const mountMedallion = nearChapter(6);
  const mountColonnade = nearChapter(6);
  const mountAstrolabe = nearChapter(7);
  const mountHelix = nearChapter(7) || nearChapter(9);
  const mountCaesura = nearChapter(8);
  const mountHourglass = nearChapter(9);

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

  useFrame((state, delta) => {
    // Weighted, silky museum follow locked 1:1 to slow Lenis scroll
    dampSmoothScroll(delta, 6.0);

    const t = state.clock.getElapsedTime();

    // Whisper-calm gallery camera breathing
    state.camera.position.x = Math.sin(t * 0.09) * 0.02;
    state.camera.position.y = Math.cos(t * 0.08) * 0.014;
    state.camera.lookAt(0, 0, 0);

    // 1. Chapter IV Group A (Opener -> Tech 1): SOLO Signet Rings descending, orbiting & advancing toward camera
    const uSignets = smoothSlotProgress["ch4-signets"];
    const aSignets = scrubArc(uSignets, 0.18, 0.8);
    if (signetsRigRef.current) {
      signetsRigRef.current.visible = aSignets.fade > 0.015;
      if (signetsRigRef.current.visible) {
        const travel = THREE.MathUtils.smoothstep(uSignets, 0.12, 0.84);
        const sx =
          THREE.MathUtils.lerp(3.1, 1.48, aSignets.enter) -
          travel * 0.18 +
          aSignets.exit * 3.4;
        const sy =
          THREE.MathUtils.lerp(0.32, -0.24, travel) +
          Math.sin(t * 0.22) * 0.014 +
          aSignets.exit * 0.35;
        const sz = THREE.MathUtils.lerp(-0.38, 0.36, travel) - aSignets.exit * 1.8;
        signetsRigRef.current.position.set(sx, sy, sz);
        signetsRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.14, -0.08, travel),
          THREE.MathUtils.lerp(-0.55, 0.95, travel),
          THREE.MathUtils.lerp(-0.08, 0.08, travel)
        );
        signetsRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.66, 0.96, aSignets.enter) * (1 - aSignets.exit * 0.55)
        );
        applyRigFade(signetsRigRef.current, aSignets.fade);
      }
    }

    // 2. Chapter IV Group B (Tech 2 -> Tech 3 -> Compare) + Chapter VIII Group B (Tech 15 -> Compare)
    const uRifle4 = smoothSlotProgress["ch4-rifle"];
    const aRifle4 = scrubArc(uRifle4, 0.15, 0.8);

    const uPedestal8 = smoothSlotProgress["ch8-pedestal"];
    const aPedestal8 = scrubArc(uPedestal8, 0.2, 0.78);

    if (rifleRigRef.current) {
      const showRifle = aRifle4.fade > 0.015 || aPedestal8.fade > 0.015;
      rifleRigRef.current.visible = showRifle;
      if (showRifle) {
        if (aRifle4.presence >= aPedestal8.presence) {
          // Sweeps from steep high-profile angle (Tech 2) down into dramatic close-up leveling as threads unwind (Tech 3)
          const sweep = THREE.MathUtils.smoothstep(uRifle4, 0.12, 0.84);
          const rx =
            THREE.MathUtils.lerp(3.2, 1.44, aRifle4.enter) -
            sweep * 0.14 +
            aRifle4.exit * 3.4;
          const ry = THREE.MathUtils.lerp(0.24, -0.2, sweep) + Math.sin(t * 0.22) * 0.014;
          const rz = THREE.MathUtils.lerp(-0.35, 0.36, sweep) - aRifle4.exit * 1.8;
          rifleRigRef.current.position.set(rx, ry, rz);
          rifleRigRef.current.rotation.set(
            THREE.MathUtils.lerp(0.18, 0.04, sweep),
            THREE.MathUtils.lerp(-0.88, 0.18, sweep),
            THREE.MathUtils.lerp(0.36, 0.06, sweep)
          );
          rifleRigRef.current.scale.setScalar(
            THREE.MathUtils.lerp(0.42, 0.54, aRifle4.enter) * (1 - aRifle4.exit * 0.55)
          );
          applyRigFade(rifleRigRef.current, aRifle4.fade);
        } else {
          // Rifle glides gently down from elevated poise and settles calmly into the obsidian pedestal cradles
          const settle = THREE.MathUtils.smoothstep(uPedestal8, 0.0, 0.42);
          const orbit = THREE.MathUtils.smoothstep(uPedestal8, 0.25, 0.85);
          const rx = THREE.MathUtils.lerp(2.8, 1.24, aPedestal8.enter) + aPedestal8.exit * 3.4;
          const ry = THREE.MathUtils.lerp(0.68, -0.05, settle);
          const rz = THREE.MathUtils.lerp(-0.25, 0.22, orbit) - aPedestal8.exit * 1.8;
          rifleRigRef.current.position.set(rx, ry, rz);
          rifleRigRef.current.rotation.set(
            0.14,
            THREE.MathUtils.lerp(-0.92, -0.58, orbit),
            THREE.MathUtils.lerp(0.24, 0.0, settle)
          );
          rifleRigRef.current.scale.setScalar(
            THREE.MathUtils.lerp(0.36, 0.44, aPedestal8.enter) * (1 - aPedestal8.exit * 0.55)
          );
          applyRigFade(rifleRigRef.current, aPedestal8.fade);
        }
      }
    }

    if (pedestalRigRef.current) {
      pedestalRigRef.current.visible = aPedestal8.fade > 0.015;
      if (pedestalRigRef.current.visible) {
        const orbit = THREE.MathUtils.smoothstep(uPedestal8, 0.25, 0.85);
        const px = THREE.MathUtils.lerp(2.8, 1.24, aPedestal8.enter) + aPedestal8.exit * 3.4;
        const py = THREE.MathUtils.lerp(-1.25, -0.14, aPedestal8.enter);
        const pz = THREE.MathUtils.lerp(-0.25, 0.22, orbit) - aPedestal8.exit * 1.8;
        pedestalRigRef.current.position.set(px, py, pz);
        pedestalRigRef.current.rotation.set(0.14, THREE.MathUtils.lerp(-0.92, -0.58, orbit), 0.0);
        pedestalRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.36, 0.44, aPedestal8.enter) * (1 - aPedestal8.exit * 0.55)
        );
        applyRigFade(pedestalRigRef.current, aPedestal8.fade);
      }
    }

    // 3. Chapter V Group A (Opener -> Tech 4): SOLO Baroque Gold Hand-Mirror sweeping across reflection arc
    const uMirror = smoothSlotProgress["ch5-mirror"];
    const aMirror = scrubArc(uMirror, 0.18, 0.8);
    if (heirloomMirrorRigRef.current) {
      heirloomMirrorRigRef.current.visible = aMirror.fade > 0.015;
      if (heirloomMirrorRigRef.current.visible) {
        const sweep = THREE.MathUtils.smoothstep(uMirror, 0.1, 0.84);
        const mx =
          THREE.MathUtils.lerp(-3.1, -1.48, aMirror.enter) +
          sweep * 0.16 -
          aMirror.exit * 3.4;
        const my = THREE.MathUtils.lerp(0.26, -0.22, sweep) + Math.sin(t * 0.22) * 0.014;
        const mz = THREE.MathUtils.lerp(-0.42, 0.36, sweep) - aMirror.exit * 1.8;
        heirloomMirrorRigRef.current.position.set(mx, my, mz);
        heirloomMirrorRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.18, -0.06, sweep),
          THREE.MathUtils.lerp(-0.62, 0.72, sweep),
          THREE.MathUtils.lerp(-0.14, 0.12, sweep)
        );
        heirloomMirrorRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.6, 0.82, aMirror.enter) * (1 - aMirror.exit * 0.55)
        );
        applyRigFade(heirloomMirrorRigRef.current, aMirror.fade);
      }
    }

    // 4. Chapter V Group B (Tech 5 -> Tech 6 -> Compare): SOLO Opening Keepsake Locket gliding closer as lid opens
    const uLocket = smoothSlotProgress["ch5-locket"];
    const aLocket = scrubArc(uLocket, 0.15, 0.8);
    if (heirloomLocketRigRef.current) {
      heirloomLocketRigRef.current.visible = aLocket.fade > 0.015;
      if (heirloomLocketRigRef.current.visible) {
        const glide = THREE.MathUtils.smoothstep(uLocket, 0.1, 0.84);
        const lx =
          THREE.MathUtils.lerp(-3.1, -1.46, aLocket.enter) +
          glide * 0.18 -
          aLocket.exit * 3.4;
        const ly = THREE.MathUtils.lerp(0.28, -0.2, glide) + Math.sin(t * 0.22) * 0.014;
        const lz = THREE.MathUtils.lerp(-0.38, 0.44, glide) - aLocket.exit * 1.8;
        heirloomLocketRigRef.current.position.set(lx, ly, lz);
        heirloomLocketRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.14, -0.04, glide),
          THREE.MathUtils.lerp(0.55, -0.32, glide),
          THREE.MathUtils.lerp(0.08, -0.06, glide)
        );
        heirloomLocketRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.74, 1.0, aLocket.enter) * (1 - aLocket.exit * 0.55)
        );
        applyRigFade(heirloomLocketRigRef.current, aLocket.fade);
      }
    }

    // 5. Chapter VI Group A (Opener -> Tech 7): SOLO Military Campaign Medallion descending like ceremonial pendulum
    const uMedal = smoothSlotProgress["ch6-medallion"];
    const aMedal = scrubArc(uMedal, 0.18, 0.8);
    if (medallionRigRef.current) {
      medallionRigRef.current.visible = aMedal.fade > 0.015;
      if (medallionRigRef.current.visible) {
        const descend = THREE.MathUtils.smoothstep(uMedal, 0.1, 0.84);
        const mx =
          THREE.MathUtils.lerp(3.1, 1.4, aMedal.enter) -
          descend * 0.16 +
          aMedal.exit * 3.4;
        const my =
          THREE.MathUtils.lerp(0.24, -0.44, descend) +
          Math.sin(t * 0.22) * 0.014 +
          aMedal.exit * 0.35;
        const mz = THREE.MathUtils.lerp(-0.36, 0.38, descend) - aMedal.exit * 1.8;
        medallionRigRef.current.position.set(mx, my, mz);
        medallionRigRef.current.rotation.set(
          THREE.MathUtils.lerp(-0.1, 0.12, descend),
          THREE.MathUtils.lerp(-0.78, 0.62, descend),
          THREE.MathUtils.lerp(0.14, -0.1, descend)
        );
        medallionRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.64, 0.84, aMedal.enter) * (1 - aMedal.exit * 0.55)
        );
        applyRigFade(medallionRigRef.current, aMedal.fade);
      }
    }

    // 6. Chapter VI Group B (Tech 8 -> Tech 9 -> Compare): SOLO Fluted Colonnade orbiting & tilting down to reveal carpet deck
    const uColonnade = smoothSlotProgress["ch6-colonnade"];
    const aColonnade = scrubArc(uColonnade, 0.15, 0.8);
    if (colonnadeRigRef.current) {
      colonnadeRigRef.current.visible = aColonnade.fade > 0.015;
      if (colonnadeRigRef.current.visible) {
        const orbit = THREE.MathUtils.smoothstep(uColonnade, 0.12, 0.84);
        const cx = THREE.MathUtils.lerp(3.1, 1.32, aColonnade.enter) + aColonnade.exit * 3.4;
        const cy = THREE.MathUtils.lerp(-1.05, -0.58, aColonnade.enter) - orbit * 0.14;
        const cz = THREE.MathUtils.lerp(-0.42, 0.34, orbit) - aColonnade.exit * 1.8;
        colonnadeRigRef.current.position.set(cx, cy, cz);
        colonnadeRigRef.current.rotation.set(
          THREE.MathUtils.lerp(-0.04, 0.24, orbit),
          THREE.MathUtils.lerp(-0.55, 0.65, orbit),
          0
        );
        colonnadeRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.54, 0.7, aColonnade.enter) * (1 - aColonnade.exit * 0.55)
        );
        applyRigFade(colonnadeRigRef.current, aColonnade.fade);
      }
    }

    // 7. Chapter VII Group A (Opener -> Tech 10): SOLO Colonial Astrolabe & Globe gliding forward in clockwork motion
    const uAstro = smoothSlotProgress["ch7-astrolabe"];
    const aAstro = scrubArc(uAstro, 0.18, 0.8);
    if (astrolabeRigRef.current) {
      astrolabeRigRef.current.visible = aAstro.fade > 0.015;
      if (astrolabeRigRef.current.visible) {
        const sweep = THREE.MathUtils.smoothstep(uAstro, 0.1, 0.84);
        const ax =
          THREE.MathUtils.lerp(-3.1, -1.44, aAstro.enter) +
          sweep * 0.16 -
          aAstro.exit * 3.4;
        const ay = THREE.MathUtils.lerp(0.24, -0.22, sweep) + Math.sin(t * 0.2) * 0.014;
        const az = THREE.MathUtils.lerp(-0.44, 0.38, sweep) - aAstro.exit * 1.8;
        astrolabeRigRef.current.position.set(ax, ay, az);
        astrolabeRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.18, -0.1, sweep),
          THREE.MathUtils.lerp(-0.45, 0.78, sweep),
          THREE.MathUtils.lerp(-0.1, 0.1, sweep)
        );
        astrolabeRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.48, 0.64, aAstro.enter) * (1 - aAstro.exit * 0.55)
        );
        applyRigFade(astrolabeRigRef.current, aAstro.fade);
      }
    }

    // 8. Chapter VII Group B (Tech 11 -> 12) + Chapter IX Group A (Opener -> Tech 16): SOLO DNA Helix corkscrewing smoothly with scroll
    const uHelix7 = smoothSlotProgress["ch7-helix"];
    const aHelix7 = scrubArc(uHelix7, 0.15, 0.8);

    const uHelix9 = smoothSlotProgress["ch9-helix"];
    const aHelix9 = scrubArc(uHelix9, 0.18, 0.8);

    if (helixRigRef.current) {
      const showHelix = aHelix7.fade > 0.015 || aHelix9.fade > 0.015;
      helixRigRef.current.visible = showHelix;
      if (showHelix) {
        const isCh9 = aHelix9.presence >= aHelix7.presence;
        const arc = isCh9 ? aHelix9 : aHelix7;
        const u = isCh9 ? uHelix9 : uHelix7;
        const flow = THREE.MathUtils.smoothstep(u, 0.1, 0.86);

        const hx =
          THREE.MathUtils.lerp(-3.1, -1.46, arc.enter) + flow * 0.14 - arc.exit * 3.4;
        const hy = isCh9
          ? THREE.MathUtils.lerp(0.3, -0.26, flow)
          : THREE.MathUtils.lerp(-0.3, 0.26, flow);
        const hz = THREE.MathUtils.lerp(-0.38, 0.38, flow) - arc.exit * 1.8;

        helixRigRef.current.position.set(hx, hy, hz);
        helixRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.1, -0.08, flow),
          -0.6 + flow * (isCh9 ? 3.2 : 5.2) + t * 0.025,
          isCh9 ? THREE.MathUtils.lerp(0.22, -0.18, flow) : THREE.MathUtils.lerp(-0.12, 0.1, flow)
        );
        helixRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.52, 0.7, arc.enter) * (1 - arc.exit * 0.55)
        );
        applyRigFade(helixRigRef.current, arc.fade);
      }
    }

    if (helixContrastLightRef.current) {
      const helixFade = Math.max(aHelix7.fade, aHelix9.fade);
      const contrastBoost = aHelix7.presence * THREE.MathUtils.smoothstep(uHelix7, 0.26, 0.64);
      helixContrastLightRef.current.intensity = (1.2 + contrastBoost * 4.2) * helixFade;
      const sweepAngle = uHelix7 * Math.PI * 2.5 + t * 0.15;
      helixContrastLightRef.current.position.set(
        Math.cos(sweepAngle) * 1.5,
        Math.sin(sweepAngle * 0.7) * 1.2,
        1.5
      );
    }

    // 9. Chapter VIII Group A (Opener -> Tech 13 -> Tech 14): SOLO Caesura Monoliths turning face-on & advancing as gaps fracture open
    const uCaesura = smoothSlotProgress["ch8-caesura"];
    const aCaesura = scrubArc(uCaesura, 0.15, 0.84);
    if (caesuraRigRef.current) {
      caesuraRigRef.current.visible = aCaesura.fade > 0.015;
      if (caesuraRigRef.current.visible) {
        const sweep = THREE.MathUtils.smoothstep(uCaesura, 0.12, 0.84);
        const cx =
          THREE.MathUtils.lerp(3.1, 1.38, aCaesura.enter) -
          sweep * 0.14 +
          aCaesura.exit * 3.4;
        const cy = THREE.MathUtils.lerp(0.22, -0.18, sweep) + Math.sin(t * 0.2) * 0.014;
        const cz = THREE.MathUtils.lerp(-0.4, 0.36, sweep) - aCaesura.exit * 1.8;
        caesuraRigRef.current.position.set(cx, cy, cz);
        caesuraRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.22, -0.04, sweep),
          THREE.MathUtils.lerp(-0.52, 0.34, sweep),
          0
        );
        caesuraRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.56, 0.74, aCaesura.enter) * (1 - aCaesura.exit * 0.55)
        );
        applyRigFade(caesuraRigRef.current, aCaesura.fade);
      }
    }

    // 10. Chapter IX Group B (Tech 17 -> Tech 18 -> Compare): SOLO Turned Brass & Crystal Hourglass banking & advancing as sand drains
    const uHourglass = smoothSlotProgress["ch9-hourglass"];
    const aHourglass = scrubArc(uHourglass, 0.15, 0.8);
    if (hourglassRigRef.current) {
      hourglassRigRef.current.visible = aHourglass.fade > 0.015;
      if (hourglassRigRef.current.visible) {
        const flow = THREE.MathUtils.smoothstep(uHourglass, 0.1, 0.84);
        const gx =
          THREE.MathUtils.lerp(-3.1, -1.48, aHourglass.enter) +
          flow * 0.16 -
          aHourglass.exit * 3.4;
        const gy = THREE.MathUtils.lerp(0.26, -0.22, flow) + Math.sin(t * 0.2) * 0.014;
        const gz = THREE.MathUtils.lerp(-0.38, 0.42, flow) - aHourglass.exit * 1.8;
        hourglassRigRef.current.position.set(gx, gy, gz);
        hourglassRigRef.current.rotation.set(
          THREE.MathUtils.lerp(0.14, -0.06, flow),
          THREE.MathUtils.lerp(-0.62, 0.85, flow),
          THREE.MathUtils.lerp(-0.16, 0.14, flow)
        );
        hourglassRigRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.74, 1.0, aHourglass.enter) * (1 - aHourglass.exit * 0.55)
        );
        applyRigFade(hourglassRigRef.current, aHourglass.fade);
      }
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

      {mountBook && (
        <Suspense fallback={null}>
          <BookSculpture />
        </Suspense>
      )}

      {mountSignets && (
        <group ref={signetsRigRef} visible={false}>
          <LineageSignetRings />
        </group>
      )}

      {mountRifle && (
        <group ref={rifleRigRef} visible={false}>
          <RifleSculpture />
          <DisentangleThreads />
        </group>
      )}

      {mountPedestal && (
        <group ref={pedestalRigRef} visible={false}>
          <RelicPedestal />
        </group>
      )}

      {mountMirror && (
        <group ref={heirloomMirrorRigRef} visible={false}>
          <HeirloomSculpture />
        </group>
      )}

      {mountLocket && (
        <group ref={heirloomLocketRigRef} visible={false}>
          <HeirloomConstellation />
        </group>
      )}

      {mountMedallion && (
        <group ref={medallionRigRef} visible={false}>
          <AllegoryMedallion />
        </group>
      )}

      {mountColonnade && (
        <group ref={colonnadeRigRef} visible={false}>
          <AllegoryColonnade />
        </group>
      )}

      {mountAstrolabe && (
        <group ref={astrolabeRigRef} visible={false}>
          <ColonialAstrolabe />
        </group>
      )}

      {mountHelix && (
        <group ref={helixRigRef} visible={false}>
          <pointLight ref={helixContrastLightRef} color="#FFAD4E" intensity={1.5} distance={6.0} />
          <HelixSculpture />
        </group>
      )}

      {mountCaesura && (
        <group ref={caesuraRigRef} visible={false}>
          <CaesuraBeams />
        </group>
      )}

      {mountHourglass && (
        <group ref={hourglassRigRef} visible={false}>
          <EnjambedHourglass />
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
