"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const FRECKLE_COUNT = 62;
const SUNBURST_RAYS = 24;

function seeded(n: number): number {
  const s = Math.sin(n * 91.3 + 47.1) * 43758.5453;
  return s - Math.floor(s);
}

// Procedural warm Carrara alabaster-marble veining texture for the classical portrait bust
function createAlabasterMarbleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#F0E6D6";
  ctx.fillRect(0, 0, 512, 512);

  // Soft warm gold-taupe marble veins
  for (let i = 0; i < 28; i++) {
    const startY = (i / 28) * 512;
    ctx.beginPath();
    ctx.moveTo(0, startY);
    for (let x = 0; x <= 512; x += 16) {
      const y =
        startY +
        Math.sin(x * 0.02 + i * 0.9) * 24 +
        Math.cos(x * 0.045 - i * 0.5) * 11;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      i % 3 === 0 ? "rgba(186, 146, 86, 0.22)" : "rgba(140, 114, 88, 0.14)";
    ctx.lineWidth = i % 4 === 0 ? 2.6 : 1.2;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Museum Dual-Piece Heirloom Sculpture for Chapter V ("Passed Down"):
// 1. Classical Carrara Alabaster-Ivory Bust with sculpted cheekbones inlaid with glowing
//    terracotta-gold kintsugi freckles, resting on a fluted obsidian & 24k gold museum plinth.
// 2. Framed behind by an ornate Baroque 24k Gold Sunburst Heirloom Mirror halo!
export default function HeirloomSculpture() {
  const frecklesRef = useRef<THREE.InstancedMesh>(null);
  const raysRef = useRef<THREE.InstancedMesh>(null);

  const {
    bustGeo,
    plinthGeo,
    outerMirrorGeo,
    innerBezelGeo,
    mirrorGlassGeo,
    rayGeo,
    freckleGeo,
    marbleTex,
    alabasterMat,
    obsidianMat,
    obsidianMirrorMat,
    goldMat,
    antiqueBrassMat,
    freckleMat,
  } = useMemo(() => {
    // 1. Sculpted Classical Portrait Bust (LatheGeometry with artistic facial cheek & brow sculpting)
    const bustProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -0.78),
      new THREE.Vector2(0.56, -0.78), // draped classical shoulders base
      new THREE.Vector2(0.62, -0.62),
      new THREE.Vector2(0.42, -0.45), // collarbone curve
      new THREE.Vector2(0.22, -0.32), // slender neck
      new THREE.Vector2(0.21, -0.14),
      new THREE.Vector2(0.32, -0.02), // jawline / chin transition
      new THREE.Vector2(0.45, 0.16), // sculpted cheeks
      new THREE.Vector2(0.48, 0.36), // prominent cheekbones
      new THREE.Vector2(0.45, 0.56), // brow / temples
      new THREE.Vector2(0.4, 0.67), // upper forehead
      new THREE.Vector2(0.31, 0.75), // crown curve
      new THREE.Vector2(0.2, 0.795),
      new THREE.Vector2(0.09, 0.818),
      new THREE.Vector2(0.0, 0.825), // smooth crown apex
    ];
    const bGeo = new THREE.LatheGeometry(bustProfile, 84);

    // Sculpt subtle human anatomical facial asymmetry (gentle forward nose bridge, cheek planes, oval cranium)
    const pos = bGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);

      // Ovalize head slightly (narrower side-to-side, deeper front-to-back)
      let nx = vx * 0.86;
      let nz = vz * 1.06;

      // Sculpt soft classical cheekbones & subtle brow/nose ridge on the front (+Z) face
      if (vz > 0.05 && vy > -0.05 && vy < 0.68) {
        const frontMask = THREE.MathUtils.clamp(vz / 0.45, 0, 1);
        // Subtle nose bridge down center line (x near 0)
        const noseRidge =
          Math.exp(-vx * vx * 48) *
          Math.exp(-Math.pow((vy - 0.3) / 0.18, 2)) *
          0.11 *
          frontMask;
        // Soft sculpted cheek fullness on left & right (+x / -x around y = 0.24)
        const cheekLeft =
          Math.exp(-Math.pow((vx + 0.22) / 0.15, 2)) *
          Math.exp(-Math.pow((vy - 0.24) / 0.14, 2)) *
          0.075 *
          frontMask;
        const cheekRight =
          Math.exp(-Math.pow((vx - 0.22) / 0.15, 2)) *
          Math.exp(-Math.pow((vy - 0.24) / 0.14, 2)) *
          0.075 *
          frontMask;
        // Gentle chin point
        const chin =
          Math.exp(-vx * vx * 22) *
          Math.exp(-Math.pow((vy - 0.0) / 0.09, 2)) *
          0.06 *
          frontMask;

        nz += noseRidge + cheekLeft + cheekRight + chin;
        nx *= 1.0 + (cheekLeft + cheekRight) * 0.22;
      }

      pos.setXYZ(i, nx, vy, nz);
    }
    pos.needsUpdate = true;
    bGeo.computeVertexNormals();

    // 2. Fluted Obsidian & Gold Museum Plinth beneath bust
    const plinthProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.35),
      new THREE.Vector2(0.58, -1.35),
      new THREE.Vector2(0.58, -1.25),
      new THREE.Vector2(0.46, -1.18),
      new THREE.Vector2(0.36, -0.96),
      new THREE.Vector2(0.48, -0.84),
      new THREE.Vector2(0.48, -0.78),
      new THREE.Vector2(0.0, -0.78),
    ];
    const pGeo = new THREE.LatheGeometry(plinthProfile, 24);

    // 3. Ornate Baroque 24k Gold Sunburst Heirloom Mirror Frame behind bust
    const oMirror = new THREE.TorusGeometry(1.24, 0.072, 24, 80);
    oMirror.scale(0.92, 1.18, 0.72);

    const iBezel = new THREE.TorusGeometry(1.13, 0.028, 16, 72);
    iBezel.scale(0.92, 1.18, 0.85);

    const mGlass = new THREE.CylinderGeometry(1.12, 1.12, 0.04, 60);
    mGlass.rotateX(Math.PI / 2);
    mGlass.scale(0.92, 1.18, 1);

    // Tapered baroque sunburst filigree ray
    const rGeo = new THREE.ConeGeometry(0.036, 0.32, 6);

    // Delicate inlaid kintsugi amber-gold freckle bead
    const fGeo = new THREE.SphereGeometry(0.024, 14, 14);

    const mTex = createAlabasterMarbleTexture();

    const albMat = new THREE.MeshStandardMaterial({
      map: mTex,
      color: "#F3EADF",
      roughness: 0.34,
      metalness: 0.06,
    });

    const obsMat = new THREE.MeshStandardMaterial({
      color: "#171412",
      roughness: 0.28,
      metalness: 0.75,
    });

    const obsMirrorMat = new THREE.MeshStandardMaterial({
      color: "#130F0D",
      roughness: 0.08,
      metalness: 0.94,
    });

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#6E4B10",
      emissiveIntensity: 0.2,
      metalness: 0.95,
      roughness: 0.16,
    });

    const aMat = new THREE.MeshStandardMaterial({
      color: "#C48E36",
      metalness: 0.9,
      roughness: 0.26,
    });

    const fMat = new THREE.MeshStandardMaterial({
      color: "#FF8A38",
      emissive: "#E85D0E",
      emissiveIntensity: 1.5,
      metalness: 0.3,
      roughness: 0.2,
    });

    return {
      bustGeo: bGeo,
      plinthGeo: pGeo,
      outerMirrorGeo: oMirror,
      innerBezelGeo: iBezel,
      mirrorGlassGeo: mGlass,
      rayGeo: rGeo,
      freckleGeo: fGeo,
      marbleTex: mTex,
      alabasterMat: albMat,
      obsidianMat: obsMat,
      obsidianMirrorMat: obsMirrorMat,
      goldMat: gMat,
      antiqueBrassMat: aMat,
      freckleMat: fMat,
    };
  }, []);

  // Populate inlaid kintsugi amber freckles across both cheekbones + nose bridge, and baroque sunburst rays
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (frecklesRef.current) {
      const cOrange = new THREE.Color("#FF8A38");
      const cGold = new THREE.Color("#F6D482");
      const cTerracotta = new THREE.Color("#D95E20");

      for (let i = 0; i < FRECKLE_COUNT; i++) {
        // Cluster organically across the left cheek, nose bridge, and right cheek of the alabaster bust
        const side = i % 5 === 0 ? 0 : i % 2 === 0 ? 1 : -1;
        const spreadX = (seeded(i + 1) - 0.5) * (side === 0 ? 0.16 : 0.24);
        const fx = side * 0.2 + spreadX;
        const fy = 0.16 + seeded(i + 101) * 0.22;
        // Project onto the curved front cheek surface (+Z)
        const cheekRadius = 0.49;
        const fz =
          Math.sqrt(Math.max(0.04, cheekRadius * cheekRadius - fx * fx * 1.15)) + 0.025;
        const sc = 0.42 + seeded(i + 201) * 0.85;

        dummy.position.set(fx, fy, fz);
        dummy.scale.set(sc, sc, sc * 0.55);
        dummy.updateMatrix();
        frecklesRef.current.setMatrixAt(i, dummy.matrix);

        const pick = seeded(i + 301);
        frecklesRef.current.setColorAt(i, pick < 0.48 ? cOrange : pick < 0.82 ? cGold : cTerracotta);
      }
      frecklesRef.current.instanceMatrix.needsUpdate = true;
      if (frecklesRef.current.instanceColor) frecklesRef.current.instanceColor.needsUpdate = true;
    }

    if (raysRef.current) {
      for (let i = 0; i < SUNBURST_RAYS; i++) {
        const a = (i / SUNBURST_RAYS) * Math.PI * 2;
        const isLong = i % 2 === 0;
        const rx = Math.cos(a) * 1.38 * 0.92;
        const ry = Math.sin(a) * 1.38 * 1.18;

        dummy.position.set(rx, ry, -0.45);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.scale.set(isLong ? 1.05 : 0.72, isLong ? 1.25 : 0.75, 0.8);
        dummy.updateMatrix();
        raysRef.current.setMatrixAt(i, dummy.matrix);
      }
      raysRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      bustGeo.dispose();
      plinthGeo.dispose();
      outerMirrorGeo.dispose();
      innerBezelGeo.dispose();
      mirrorGlassGeo.dispose();
      rayGeo.dispose();
      freckleGeo.dispose();
      marbleTex.dispose();
      alabasterMat.dispose();
      obsidianMat.dispose();
      obsidianMirrorMat.dispose();
      goldMat.dispose();
      antiqueBrassMat.dispose();
      freckleMat.dispose();
    };
  }, [
    bustGeo,
    plinthGeo,
    outerMirrorGeo,
    innerBezelGeo,
    mirrorGlassGeo,
    rayGeo,
    freckleGeo,
    marbleTex,
    alabasterMat,
    obsidianMat,
    obsidianMirrorMat,
    goldMat,
    antiqueBrassMat,
    freckleMat,
  ]);

  return (
    <group>
      {/* 1. Foreground Hero: Classical Carrara Alabaster Bust + Kintsugi Gold/Amber Freckles */}
      <group position={[0, 0.05, 0.16]}>
        <mesh geometry={bustGeo} material={alabasterMat} />
        <mesh geometry={plinthGeo} material={obsidianMat} />
        {/* Inlaid 24k gold rings on the museum plinth */}
        <mesh position={[0, -0.78, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <torusGeometry args={[0.48, 0.02, 14, 48]} />
        </mesh>
        <mesh position={[0, -1.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <torusGeometry args={[0.58, 0.022, 14, 48]} />
        </mesh>
        {/* Glowing terracotta-gold freckles across both sculpted cheekbones */}
        <instancedMesh ref={frecklesRef} args={[freckleGeo, freckleMat, FRECKLE_COUNT]} />
      </group>

      {/* 2. Background Halo: Ornate Baroque 24k Gold Sunburst Heirloom Mirror */}
      <group position={[0, 0.08, -0.45]}>
        <mesh geometry={outerMirrorGeo} material={goldMat} />
        <mesh geometry={innerBezelGeo} material={antiqueBrassMat} position={[0, 0, 0.03]} />
        <mesh geometry={mirrorGlassGeo} material={obsidianMirrorMat} position={[0, 0, -0.02]} />
        {/* Top baroque crown finial */}
        <mesh position={[0, 1.56, 0]} material={goldMat}>
          <octahedronGeometry args={[0.14, 1]} />
        </mesh>
      </group>
      {/* 24 alternating gold filigree sunburst rays radiating behind the mirror */}
      <instancedMesh ref={raysRef} args={[rayGeo, goldMat, SUNBURST_RAYS]} />
    </group>
  );
}
