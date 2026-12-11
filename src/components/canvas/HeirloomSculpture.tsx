"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { canvasToDataTexture } from "@/lib/canvasTexture";

const PEARL_COUNT = 44;
const FRECKLE_COUNT = 52;

function seeded(n: number): number {
  const s = Math.sin(n * 91.3 + 47.1) * 43758.5453;
  return s - Math.floor(s);
}

// Fine concentric guilloché engine-turned brass engraving texture for the mirror's backplate
function createGuillocheTexture(): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(384 / 512, 384 / 512);

  ctx.fillStyle = "#B88632";
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(255, 232, 175, 0.35)";
  ctx.lineWidth = 1.5;
  for (let r = 18; r < 250; r += 9) {
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.04) {
      const wave = Math.sin(a * 24) * 2.5;
      const x = 256 + Math.cos(a) * (r + wave);
      const y = 256 + Math.sin(a) * (r + wave);
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  return canvasToDataTexture(canvas, { srgb: true, anisotropy: 4 });
}

// High-poly, smooth museum-grade Antique 24k Gold Hand-Mirror & Cloisonné Freckle Constellation
// Built with 128-segment LatheGeometry stepped ogee bezel molding, turned fluted handle,
// recessed pearl bezel channel, clearcoat obsidian mirror glass, and flush amber-gold freckles.
export default function HeirloomSculpture() {
  const pearlsRef = useRef<THREE.InstancedMesh>(null);
  const frecklesRef = useRef<THREE.InstancedMesh>(null);

  const {
    frameLatheGeo,
    handleLatheGeo,
    mirrorGlassGeo,
    backPlateGeo,
    crestRingGeo,
    pearlGeo,
    freckleGeo,
    guillocheTex,
    goldMat,
    antiqueBrassMat,
    backplateMat,
    mirrorGlassMat,
    freckleMat,
  } = useMemo(() => {
    // 1. High-poly stepped Baroque Ogee Mirror Frame built via 128-segment LatheGeometry!
    // Cross-section profile rotated around Y, then tilted forward into XY plane & scaled into a crisp oval
    const frameProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.98, -0.045), // inner rear lip
      new THREE.Vector2(0.98, 0.055), // inner glass bezel wall
      new THREE.Vector2(1.03, 0.075), // stepped inner fillet
      new THREE.Vector2(1.08, 0.062), // recessed pearl channel floor
      new THREE.Vector2(1.13, 0.095), // convex ogee ridge peak
      new THREE.Vector2(1.19, 0.088),
      new THREE.Vector2(1.23, 0.052), // outer cove drop
      new THREE.Vector2(1.25, 0.0), // outer milled rim
      new THREE.Vector2(1.22, -0.055), // rear chamfer
      new THREE.Vector2(1.12, -0.078), // solid brass back rim
      new THREE.Vector2(0.98, -0.045), // close profile cleanly
    ];
    const fGeo = new THREE.LatheGeometry(frameProfile, 128);
    fGeo.rotateX(Math.PI / 2);
    fGeo.scale(0.84, 1.12, 1.0);
    fGeo.computeVertexNormals();

    // 2. Turned Fluted Antique Gold Mirror Handle (64-segment LatheGeometry)
    const handleProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.115, 0.0), // neck collar joining frame
      new THREE.Vector2(0.13, -0.045), // flared collar ring
      new THREE.Vector2(0.082, -0.11), // pinched neck waist
      new THREE.Vector2(0.095, -0.18), // decorative bead ring
      new THREE.Vector2(0.072, -0.25),
      new THREE.Vector2(0.105, -0.58), // graceful ergonomic grip swell
      new THREE.Vector2(0.122, -0.88),
      new THREE.Vector2(0.088, -1.12), // lower taper
      new THREE.Vector2(0.108, -1.18), // pommel collar
      new THREE.Vector2(0.065, -1.27), // teardrop finial
      new THREE.Vector2(0.0, -1.32), // smooth finial tip
    ];
    const hGeo = new THREE.LatheGeometry(handleProfile, 64);
    hGeo.computeVertexNormals();

    // 3. Recessed clearcoat obsidian mirror glass disc
    const mGlass = new THREE.CylinderGeometry(1.0, 1.0, 0.032, 96);
    mGlass.rotateX(Math.PI / 2);
    mGlass.scale(0.84, 1.12, 1.0);

    // 4. Gently domed engine-turned guilloché brass backplate
    const bPlate = new THREE.SphereGeometry(1.06, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.45);
    bPlate.rotateX(-Math.PI / 2);
    bPlate.scale(0.84, 1.12, 0.12);

    // 5. Top sculpted oval crest loop
    const cRing = new THREE.TorusGeometry(0.12, 0.024, 20, 48);

    // Smooth gilded pearls & flush cloisonné freckle discs
    const pGeo = new THREE.SphereGeometry(0.026, 18, 18);
    const frGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.008, 24);
    frGeo.rotateX(Math.PI / 2);

    const gTex = createGuillocheTexture();

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F3CE7A",
      emissive: "#6E4A10",
      emissiveIntensity: 0.16,
      metalness: 0.96,
      roughness: 0.16,
    });

    const aMat = new THREE.MeshStandardMaterial({
      color: "#C49038",
      metalness: 0.9,
      roughness: 0.28,
    });

    const bpMat = new THREE.MeshStandardMaterial({
      map: gTex,
      bumpMap: gTex,
      bumpScale: 0.006,
      metalness: 0.9,
      roughness: 0.26,
    });

    // Physical clearcoat obsidian mirror glass
    const mgMat = new THREE.MeshPhysicalMaterial({
      color: "#120E0C",
      metalness: 0.85,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
    });

    const frMat = new THREE.MeshStandardMaterial({
      color: "#FF8A38",
      emissive: "#D8560C",
      emissiveIntensity: 1.15,
      metalness: 0.45,
      roughness: 0.22,
    });

    return {
      frameLatheGeo: fGeo,
      handleLatheGeo: hGeo,
      mirrorGlassGeo: mGlass,
      backPlateGeo: bPlate,
      crestRingGeo: cRing,
      pearlGeo: pGeo,
      freckleGeo: frGeo,
      guillocheTex: gTex,
      goldMat: gMat,
      antiqueBrassMat: aMat,
      backplateMat: bpMat,
      mirrorGlassMat: mgMat,
      freckleMat: frMat,
    };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    // Seat 44 smooth gold seed pearls cleanly inside the recessed bezel channel (r = 1.08)
    if (pearlsRef.current) {
      for (let i = 0; i < PEARL_COUNT; i++) {
        const a = (i / PEARL_COUNT) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * 1.08 * 0.84, Math.sin(a) * 1.08 * 1.12, 0.072);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        pearlsRef.current.setMatrixAt(i, dummy.matrix);
      }
      pearlsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Inlay 52 flush cloisonné amber-gold freckles across the dark reflective mirror glass
    if (frecklesRef.current) {
      const cOrange = new THREE.Color("#FF8A38");
      const cGold = new THREE.Color("#F5CE78");
      const cTerracotta = new THREE.Color("#D45A1C");

      for (let i = 0; i < FRECKLE_COUNT; i++) {
        const a = seeded(i + 1) * Math.PI * 2;
        const r = Math.sqrt(seeded(i + 101)) * 0.78;
        const x = Math.cos(a) * r * 0.82;
        const y = Math.sin(a) * r * 1.08;
        const sc = 0.45 + seeded(i + 201) * 1.05;

        dummy.position.set(x, y, 0.022);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sc, sc, 1);
        dummy.updateMatrix();
        frecklesRef.current.setMatrixAt(i, dummy.matrix);

        const pick = seeded(i + 301);
        frecklesRef.current.setColorAt(i, pick < 0.45 ? cOrange : pick < 0.8 ? cGold : cTerracotta);
      }
      frecklesRef.current.instanceMatrix.needsUpdate = true;
      if (frecklesRef.current.instanceColor) frecklesRef.current.instanceColor.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      frameLatheGeo.dispose();
      handleLatheGeo.dispose();
      mirrorGlassGeo.dispose();
      backPlateGeo.dispose();
      crestRingGeo.dispose();
      pearlGeo.dispose();
      freckleGeo.dispose();
      guillocheTex.dispose();
      goldMat.dispose();
      antiqueBrassMat.dispose();
      backplateMat.dispose();
      mirrorGlassMat.dispose();
      freckleMat.dispose();
    };
  }, [
    frameLatheGeo,
    handleLatheGeo,
    mirrorGlassGeo,
    backPlateGeo,
    crestRingGeo,
    pearlGeo,
    freckleGeo,
    guillocheTex,
    goldMat,
    antiqueBrassMat,
    backplateMat,
    mirrorGlassMat,
    freckleMat,
  ]);

  return (
    <group position={[0, 0.36, 0]}>
      {/* Smooth 128-segment stepped Baroque Ogee 24k Gold Mirror Frame */}
      <mesh geometry={frameLatheGeo} material={goldMat} />

      {/* 44 precision-seated gilded pearls in the recessed channel */}
      <instancedMesh ref={pearlsRef} args={[pearlGeo, antiqueBrassMat, PEARL_COUNT]} />

      {/* Clearcoat obsidian reflective mirror glass + flush cloisonné freckle constellation */}
      <mesh geometry={mirrorGlassGeo} material={mirrorGlassMat} position={[0, 0, 0.004]} />
      <instancedMesh ref={frecklesRef} args={[freckleGeo, freckleMat, FRECKLE_COUNT]} />

      {/* Gently domed engine-turned guilloché brass backplate */}
      <mesh geometry={backPlateGeo} material={backplateMat} position={[0, 0, -0.055]} />

      {/* Top baroque crest loop & collar */}
      <mesh position={[0, 1.38, 0]} material={goldMat}>
        <cylinderGeometry args={[0.045, 0.085, 0.08, 24]} />
      </mesh>
      <mesh geometry={crestRingGeo} material={goldMat} position={[0, 1.5, 0]} />

      {/* Seamlessly joined turned fluted antique gold mirror handle */}
      <mesh geometry={handleLatheGeo} material={goldMat} position={[0, -1.36, 0]} />
    </group>
  );
}
