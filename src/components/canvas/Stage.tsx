"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { dampSmoothScroll, sculptureWeights, smoothScroll } from "@/lib/scrollStore";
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

// Strictly non-overlapping ease: because sum(sculptureWeights) == 1, thresholding at 0.50
// mathematically guarantees only ONE museum sculpture is ever visible on screen at any frame.
function soloPresence(weight: number): number {
  const t = THREE.MathUtils.smoothstep(weight, 0.5, 0.96);
  // Smooth cubic ease-out for serene gallery glide-in
  return 1 - Math.pow(1 - t, 3);
}

function SceneChoreography() {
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
    dampSmoothScroll(delta, 13.5);

    const t = state.clock.getElapsedTime();
    const bp = smoothScroll.beatPhase;

    // Subtle gallery camera breathing
    state.camera.position.x = Math.sin(t * 0.14) * 0.028;
    state.camera.position.y = Math.cos(t * 0.12) * 0.018;
    state.camera.lookAt(0, 0, 0);

    // 1. Chapter IV — Opener & Technique 1 (Chain Naming): SOLO Signet Rings (Right)
    const pSignets = soloPresence(sculptureWeights["ch4-signets"]);
    if (signetsRigRef.current) {
      signetsRigRef.current.visible = pSignets > 0.002;
      if (signetsRigRef.current.visible) {
        signetsRigRef.current.position.set(
          THREE.MathUtils.lerp(2.7, 1.38, pSignets),
          Math.sin(t * 0.45) * 0.025,
          0.0
        );
        signetsRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.62, 0.98, pSignets));
      }
    }

    // 2. Chapter IV — Technique 2 & 3 (Gun Symbolism & Disentangle) + Chapter VIII — Technique 15 (Resting Rifle)
    const pRifle4 = soloPresence(sculptureWeights["ch4-rifle"]);
    const pPedestal8 = soloPresence(sculptureWeights["ch8-pedestal"]);
    if (rifleRigRef.current) {
      const showRifle = pRifle4 > 0.002 || pPedestal8 > 0.002;
      rifleRigRef.current.visible = showRifle;
      if (showRifle) {
        if (pRifle4 >= pPedestal8) {
          rifleRigRef.current.position.set(
            THREE.MathUtils.lerp(2.8, 1.36, pRifle4),
            Math.sin(t * 0.45) * 0.025,
            0.0
          );
          rifleRigRef.current.rotation.set(0.1, -0.52 + bp * 0.24 + Math.sin(t * 0.24) * 0.04, 0.22);
          rifleRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.42, 0.56, pRifle4));
        } else {
          rifleRigRef.current.position.set(
            THREE.MathUtils.lerp(2.8, 1.32, pPedestal8),
            THREE.MathUtils.lerp(0.35, -0.05, pPedestal8),
            0.0
          );
          rifleRigRef.current.rotation.set(0.14, -0.62, 0.0);
          rifleRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.36, 0.48, pPedestal8));
        }
      }
    }

    if (pedestalRigRef.current) {
      pedestalRigRef.current.visible = pPedestal8 > 0.002;
      if (pedestalRigRef.current.visible) {
        pedestalRigRef.current.position.set(
          THREE.MathUtils.lerp(2.8, 1.32, pPedestal8),
          THREE.MathUtils.lerp(-0.95, -0.15, pPedestal8),
          0.0
        );
        pedestalRigRef.current.rotation.set(0.14, -0.62, 0.0);
        pedestalRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.36, 0.48, pPedestal8));
      }
    }

    // 3. Chapter V — Opener & Technique 4 (Heirloom Irony): SOLO Baroque Hand-Mirror (Left)
    const pMirror = soloPresence(sculptureWeights["ch5-mirror"]);
    if (heirloomMirrorRigRef.current) {
      heirloomMirrorRigRef.current.visible = pMirror > 0.002;
      if (heirloomMirrorRigRef.current.visible) {
        heirloomMirrorRigRef.current.position.set(
          THREE.MathUtils.lerp(-2.7, -1.4, pMirror),
          -0.04 + Math.sin(t * 0.45) * 0.025,
          0.05
        );
        heirloomMirrorRigRef.current.rotation.set(
          0.04,
          0.22 + bp * 0.25 + Math.sin(t * 0.28) * 0.06,
          0.02
        );
        heirloomMirrorRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.56, 0.82, pMirror));
      }
    }

    // 4. Chapter V — Technique 5 & 6 (Confessional Skin & Keep Them): SOLO Opening Gold Locket (Left)
    const pLocket = soloPresence(sculptureWeights["ch5-locket"]);
    if (heirloomLocketRigRef.current) {
      heirloomLocketRigRef.current.visible = pLocket > 0.002;
      if (heirloomLocketRigRef.current.visible) {
        heirloomLocketRigRef.current.position.set(
          THREE.MathUtils.lerp(-2.7, -1.38, pLocket),
          -0.08 + Math.sin(t * 0.42) * 0.025,
          0.05
        );
        heirloomLocketRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.7, 1.04, pLocket));
      }
    }

    // 5. Chapter VI — Opener & Technique 7 (War vs. Carpets): SOLO Campaign Medallion (Right)
    const pMedal = soloPresence(sculptureWeights["ch6-medallion"]);
    if (medallionRigRef.current) {
      medallionRigRef.current.visible = pMedal > 0.002;
      if (medallionRigRef.current.visible) {
        medallionRigRef.current.position.set(
          THREE.MathUtils.lerp(2.7, 1.32, pMedal),
          -0.18 + Math.sin(t * 0.42) * 0.02,
          0.05
        );
        medallionRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.58, 0.86, pMedal));
      }
    }

    // 6. Chapter VI — Technique 8 & 9 (Racial Isolation & Ongoing Labor): SOLO Fluted Colonnade (Right)
    const pColonnade = soloPresence(sculptureWeights["ch6-colonnade"]);
    if (colonnadeRigRef.current) {
      colonnadeRigRef.current.visible = pColonnade > 0.002;
      if (colonnadeRigRef.current.visible) {
        colonnadeRigRef.current.position.set(
          THREE.MathUtils.lerp(2.7, 1.32, pColonnade),
          THREE.MathUtils.lerp(-0.98, -0.62, pColonnade),
          0.05
        );
        colonnadeRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.48, 0.72, pColonnade));
      }
    }

    // 7. Chapter VII — Opener & Technique 10 (Colonial Metaphor): SOLO Brass Astrolabe & Globe (Left)
    const pAstro = soloPresence(sculptureWeights["ch7-astrolabe"]);
    if (astrolabeRigRef.current) {
      astrolabeRigRef.current.visible = pAstro > 0.002;
      if (astrolabeRigRef.current.visible) {
        astrolabeRigRef.current.position.set(
          THREE.MathUtils.lerp(-2.7, -1.36, pAstro),
          Math.sin(t * 0.38) * 0.025,
          0.0
        );
        astrolabeRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.44, 0.64, pAstro));
      }
    }

    // 8. Chapter VII — Techniques 11-12 (DNA & Light/Dark Contrast) & Chapter IX — Opener & Technique 16 (Enjambed Couplets): SOLO DNA Helix (Left)
    const pHelix7 = soloPresence(sculptureWeights["ch7-helix"]);
    const pHelix9 = soloPresence(sculptureWeights["ch9-helix"]);
    if (helixRigRef.current) {
      const pHelix = Math.max(pHelix7, pHelix9);
      helixRigRef.current.visible = pHelix > 0.002;
      if (helixRigRef.current.visible) {
        helixRigRef.current.position.set(
          THREE.MathUtils.lerp(-2.7, -1.42, pHelix),
          Math.sin(t * 0.35) * 0.025,
          -0.1
        );
        helixRigRef.current.rotation.set(0.04, t * 0.24 + bp * 1.45, 0.0);
        helixRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.48, 0.7, pHelix));
      }
    }
    if (helixContrastLightRef.current) {
      // Sweeping golden illumination rises during Technique 12 ("light enough to illuminate the patches of darkness")
      const contrastBoost = pHelix7 * bp;
      helixContrastLightRef.current.intensity = 1.2 + contrastBoost * 3.8;
      helixContrastLightRef.current.position.set(
        Math.cos(t * 0.9) * 1.4,
        Math.sin(t * 0.7) * 1.2,
        1.5
      );
    }

    // 9. Chapter VIII — Opener, Technique 13 (Unbroken Block) & Technique 14 (Wide Caesuras): SOLO Caesura Monoliths (Right)
    const pCaesura = soloPresence(sculptureWeights["ch8-caesura"]);
    if (caesuraRigRef.current) {
      caesuraRigRef.current.visible = pCaesura > 0.002;
      if (caesuraRigRef.current.visible) {
        caesuraRigRef.current.position.set(
          THREE.MathUtils.lerp(2.7, 1.32, pCaesura),
          Math.sin(t * 0.36) * 0.02,
          0.0
        );
        caesuraRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.54, 0.76, pCaesura));
      }
    }

    // 10. Chapter IX — Techniques 17-18 (Time Shift & Casual vs. Formal Diction): SOLO Brass & Crystal Hourglass (Left)
    const pHourglass = soloPresence(sculptureWeights["ch9-hourglass"]);
    if (hourglassRigRef.current) {
      hourglassRigRef.current.visible = pHourglass > 0.002;
      if (hourglassRigRef.current.visible) {
        hourglassRigRef.current.position.set(
          THREE.MathUtils.lerp(-2.7, -1.42, pHourglass),
          Math.sin(t * 0.38) * 0.025,
          0.05
        );
        hourglassRigRef.current.scale.setScalar(THREE.MathUtils.lerp(0.7, 1.02, pHourglass));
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

      <group ref={signetsRigRef} visible={false}>
        <LineageSignetRings />
      </group>

      <group ref={rifleRigRef} visible={false}>
        <RifleSculpture />
        <DisentangleThreads />
      </group>

      <group ref={pedestalRigRef} visible={false}>
        <RelicPedestal />
      </group>

      <group ref={heirloomMirrorRigRef} visible={false}>
        <HeirloomSculpture />
      </group>

      <group ref={heirloomLocketRigRef} visible={false}>
        <HeirloomConstellation />
      </group>

      <group ref={medallionRigRef} visible={false}>
        <AllegoryMedallion />
      </group>

      <group ref={colonnadeRigRef} visible={false}>
        <AllegoryColonnade />
      </group>

      <group ref={astrolabeRigRef} visible={false}>
        <ColonialAstrolabe />
      </group>

      <group ref={helixRigRef} visible={false}>
        <pointLight ref={helixContrastLightRef} color="#FFAD4E" intensity={1.5} distance={6.0} />
        <HelixSculpture />
      </group>

      <group ref={caesuraRigRef} visible={false}>
        <CaesuraBeams />
      </group>

      <group ref={hourglassRigRef} visible={false}>
        <EnjambedHourglass />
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
          "radial-gradient(ellipse 26% 24% at 92% 8%, rgba(232, 106, 23, 0.08) 0%, rgba(232, 106, 23, 0) 68%)",
          "radial-gradient(ellipse 28% 24% at 10% 88%, rgba(212, 168, 83, 0.06) 0%, rgba(212, 168, 83, 0) 66%)",
          "#050505",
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
