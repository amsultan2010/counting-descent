"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothScroll } from "@/lib/scrollStore";

const IVORY_COLUMN_COUNT = 8;

function createCampaignMedalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 246);
  grad.addColorStop(0, "#E3B35A");
  grad.addColorStop(0.65, "#AD7A28");
  grad.addColorStop(1, "#5C3C0E");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer milled coin-reed border
  ctx.strokeStyle = "rgba(255, 236, 184, 0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  // Laurel wreath leaf pairs left & right
  ctx.fillStyle = "rgba(255, 234, 178, 0.52)";
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * 0.62 + i * 0.16;
      const lx = 256 + Math.sin(a) * 162 * side;
      const ly = 256 - Math.cos(a) * 162;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * (a - Math.PI * 0.5));
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 8, 0.35 * side, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Central five-pointed raised service star
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 96 : 40;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = 256 + Math.cos(a) * r;
    const y = 256 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = "#F7D98B";
  ctx.fill();
  ctx.strokeStyle = "#6B4510";
  ctx.lineWidth = 4;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createWovenCarpetTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  const b = document.createElement("canvas");
  b.width = 512;
  b.height = 512;
  const bCtx = b.getContext("2d")!;

  ctx.fillStyle = "#241B14";
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = "#707070";
  bCtx.fillRect(0, 0, 512, 512);

  // Fine herringbone woven tapestry carpet fibers
  for (let y = 0; y < 512; y += 8) {
    for (let x = 0; x < 512; x += 8) {
      const weave = ((x + y) / 8) % 2 === 0;
      ctx.fillStyle = weave ? "rgba(182, 134, 62, 0.24)" : "rgba(44, 30, 18, 0.45)";
      ctx.fillRect(x, y, 7, 4);
      bCtx.fillStyle = weave ? "#b8b8b8" : "#444444";
      bCtx.fillRect(x, y, 7, 4);
    }
  }

  // Subtle geometric gold carpet border inlay
  ctx.strokeStyle = "rgba(243, 206, 122, 0.42)";
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = "rgba(232, 106, 23, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 432, 432);

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createGrosgrainRibbonTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  // Terracotta military ribbon with centered gold honor stripes
  ctx.fillStyle = "#A93B16";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#F3CE7A";
  ctx.fillRect(46, 0, 18, 256);
  ctx.fillRect(192, 0, 18, 256);
  ctx.fillStyle = "#181310";
  ctx.fillRect(114, 0, 28, 256);

  // Horizontal silk grosgrain ribbing
  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.16)";
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// High-craft Chapter VI diptych sculpture:
// 1. Beveled 12-point Brass Military Campaign Medallion + pleated silk ribbon ("fought a war for his country")
// 2. Woven Carpet Obsidian Plinth + Curved Classical Isolation Colonnade: 8 pale alabaster columns flanking 1 solitary gold pillar
//    ("cleaned carpets for white folks" / "seeing no one who looked like him" -> "don't see anyone who looks like me")
export default function AllegoryColonnade() {
  const medalGroupRef = useRef<THREE.Group>(null);
  const colonnadeGroupRef = useRef<THREE.Group>(null);
  const goldPillarRef = useRef<THREE.Group>(null);
  const ivoryShaftsRef = useRef<THREE.InstancedMesh>(null);
  const ivoryCapsRef = useRef<THREE.InstancedMesh>(null);

  const {
    starGeo,
    wreathBezelGeo,
    medalDiscGeo,
    ribbonGeo,
    barClaspGeo,
    columnGeo,
    abacusGeo,
    plinthGeo,
    carpetGeo,
    goldMat,
    brassMat,
    medalFaceMat,
    ribbonMat,
    obsidianMat,
    carpetMat,
    alabasterMat,
    solitaryGoldMat,
    textures,
  } = useMemo(() => {
    const medalTex = createCampaignMedalTexture();
    const { map: carpetMap, bumpMap: carpetBump } = createWovenCarpetTextures();
    const ribbonTex = createGrosgrainRibbonTexture();

    // 1. 12-point beveled military star burst medallion
    const starShape = new THREE.Shape();
    for (let i = 0; i < 24; i++) {
      const r = i % 2 === 0 ? 0.56 : 0.41;
      const a = (i / 24) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();
    const sGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 5,
    });
    sGeo.translate(0, 0, -0.024);
    sGeo.computeVertexNormals();

    // 2. Turned 96-segment concentric wreath bezel frame
    const bezelProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.32, -0.02),
      new THREE.Vector2(0.32, 0.048),
      new THREE.Vector2(0.365, 0.062),
      new THREE.Vector2(0.415, 0.048),
      new THREE.Vector2(0.425, 0.0),
      new THREE.Vector2(0.39, -0.032),
      new THREE.Vector2(0.32, -0.02),
    ];
    const wGeo = new THREE.LatheGeometry(bezelProfile, 96);
    wGeo.rotateX(Math.PI / 2);

    // 3. Engraved central service disc
    const dGeo = new THREE.CylinderGeometry(0.335, 0.335, 0.056, 64);
    dGeo.rotateX(Math.PI / 2);

    // 4. Gently draped silk ribbon strip
    const ribShape = new THREE.Shape();
    ribShape.moveTo(-0.24, 0);
    ribShape.lineTo(0.24, 0);
    ribShape.lineTo(0.24, 0.72);
    ribShape.lineTo(-0.24, 0.72);
    ribShape.closePath();
    const rGeo = new THREE.ExtrudeGeometry(ribShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
    });
    rGeo.translate(0, 0, -0.012);

    // 5. Fluted brass ribbon suspension bar clasp
    const clGeo = new THREE.BoxGeometry(0.56, 0.085, 0.065);

    // 6. Classical Doric architectural column (Attic base + tapered entasis shaft + echinus capital)
    const colProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.115, 0.0), // plinth foot
      new THREE.Vector2(0.115, 0.04),
      new THREE.Vector2(0.095, 0.065), // lower torus
      new THREE.Vector2(0.082, 0.095), // scotia cove
      new THREE.Vector2(0.09, 0.12), // upper torus
      new THREE.Vector2(0.072, 0.15), // lower shaft base
      new THREE.Vector2(0.068, 0.56), // subtle entasis swell
      new THREE.Vector2(0.056, 1.12), // upper taper
      new THREE.Vector2(0.064, 1.15), // astragal collar
      new THREE.Vector2(0.098, 1.21), // flared echinus
      new THREE.Vector2(0.098, 1.24),
      new THREE.Vector2(0.0, 1.24),
    ];
    const cGeo = new THREE.LatheGeometry(colProfile, 48);
    cGeo.computeVertexNormals();

    // Square beveled abacus capital slab
    const abGeo = new THREE.BoxGeometry(0.22, 0.048, 0.22);

    // 7. Stepped obsidian gallery plinth & inlaid woven carpet deck
    const plGeo = new THREE.CylinderGeometry(1.52, 1.62, 0.14, 72);
    const cpGeo = new THREE.CylinderGeometry(1.42, 1.42, 0.028, 72);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#6E4A0E",
      emissiveIntensity: 0.18,
      metalness: 0.95,
      roughness: 0.16,
    });

    const brMat = new THREE.MeshStandardMaterial({
      color: "#B8842E",
      metalness: 0.9,
      roughness: 0.26,
    });

    const mfMat = new THREE.MeshStandardMaterial({
      map: medalTex,
      emissive: "#8A5E14",
      emissiveIntensity: 0.28,
      metalness: 0.82,
      roughness: 0.22,
    });

    const rbMat = new THREE.MeshStandardMaterial({
      map: ribbonTex,
      roughness: 0.62,
      metalness: 0.08,
    });

    const obMat = new THREE.MeshStandardMaterial({
      color: "#151210",
      metalness: 0.72,
      roughness: 0.24,
    });

    const cpMat = new THREE.MeshStandardMaterial({
      map: carpetMap,
      bumpMap: carpetBump,
      bumpScale: 0.018,
      roughness: 0.86,
      metalness: 0.06,
    });

    const alMat = new THREE.MeshStandardMaterial({
      color: "#DCD2C2",
      roughness: 0.42,
      metalness: 0.08,
    });

    const sgMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#C85A10",
      emissiveIntensity: 0.34,
      metalness: 0.95,
      roughness: 0.15,
    });

    return {
      starGeo: sGeo,
      wreathBezelGeo: wGeo,
      medalDiscGeo: dGeo,
      ribbonGeo: rGeo,
      barClaspGeo: clGeo,
      columnGeo: cGeo,
      abacusGeo: abGeo,
      plinthGeo: plGeo,
      carpetGeo: cpGeo,
      goldMat: gMat,
      brassMat: brMat,
      medalFaceMat: mfMat,
      ribbonMat: rbMat,
      obsidianMat: obMat,
      carpetMat: cpMat,
      alabasterMat: alMat,
      solitaryGoldMat: sgMat,
      textures: [medalTex, carpetMap, carpetBump, ribbonTex],
    };
  }, []);

  useEffect(() => {
    const shafts = ivoryShaftsRef.current;
    const caps = ivoryCapsRef.current;
    if (!shafts || !caps) return;

    const dummy = new THREE.Object3D();
    // Curved semicircle of 8 alabaster columns leaving the front center gap for the 1 solitary golden pillar
    const angles = [-1.32, -1.04, -0.76, -0.48, 0.48, 0.76, 1.04, 1.32];
    for (let i = 0; i < IVORY_COLUMN_COUNT; i++) {
      const a = angles[i];
      const r = 1.12;
      const x = Math.sin(a) * r;
      const z = -Math.cos(a) * r + 0.25;

      dummy.position.set(x, 0.08, z);
      dummy.rotation.set(0, a, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      shafts.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 0.08 + 1.26, z);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
    }
    shafts.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
      wreathBezelGeo.dispose();
      medalDiscGeo.dispose();
      ribbonGeo.dispose();
      barClaspGeo.dispose();
      columnGeo.dispose();
      abacusGeo.dispose();
      plinthGeo.dispose();
      carpetGeo.dispose();
      goldMat.dispose();
      brassMat.dispose();
      medalFaceMat.dispose();
      ribbonMat.dispose();
      obsidianMat.dispose();
      carpetMat.dispose();
      alabasterMat.dispose();
      solitaryGoldMat.dispose();
      textures.forEach((t) => t.dispose());
    };
  }, [
    starGeo,
    wreathBezelGeo,
    medalDiscGeo,
    ribbonGeo,
    barClaspGeo,
    columnGeo,
    abacusGeo,
    plinthGeo,
    carpetGeo,
    goldMat,
    brassMat,
    medalFaceMat,
    ribbonMat,
    obsidianMat,
    carpetMat,
    alabasterMat,
    solitaryGoldMat,
    textures,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s6 = smoothScroll.s6;

    // Medallion descends gracefully across Technique 7 -> Technique 8 while colonnade rises into focus
    const colonnadeReveal = THREE.MathUtils.smoothstep(s6, 0.34, 0.62);

    if (medalGroupRef.current) {
      medalGroupRef.current.position.set(
        0,
        THREE.MathUtils.lerp(0.88, 1.18, colonnadeReveal) + Math.sin(t * 0.55) * 0.03,
        0.15
      );
      medalGroupRef.current.rotation.set(
        0.08,
        -0.32 + s6 * 1.15 + Math.sin(t * 0.35) * 0.08,
        Math.sin(t * 0.45) * 0.03
      );
    }

    if (colonnadeGroupRef.current) {
      colonnadeGroupRef.current.position.set(
        0,
        THREE.MathUtils.lerp(-1.45, -1.02, colonnadeReveal),
        -0.12
      );
      colonnadeGroupRef.current.rotation.set(0.16, -0.25 + s6 * 0.72, 0);
      colonnadeGroupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.76, 0.92, colonnadeReveal));
    }

    if (goldPillarRef.current) {
      // Solitary golden pillar stands quietly forward of the pale colonnade
      goldPillarRef.current.position.set(0, 0.08, 0.62 + colonnadeReveal * 0.16);
    }
  });

  return (
    <group>
      {/* Upper Relic: Sculpted 12-Point Brass Military Campaign Medallion */}
      <group ref={medalGroupRef} scale={0.78}>
        <mesh geometry={starGeo} material={brassMat} />
        <mesh geometry={wreathBezelGeo} material={goldMat} />
        <mesh geometry={medalDiscGeo} material={medalFaceMat} />
        {/* Suspension ring joining medal to silk ribbon */}
        <mesh position={[0, 0.56, 0]} material={goldMat}>
          <torusGeometry args={[0.075, 0.018, 14, 36]} />
        </mesh>
        <mesh position={[0, 0.62, 0]} geometry={ribbonGeo} material={ribbonMat} />
        <mesh position={[0, 1.36, 0]} geometry={barClaspGeo} material={goldMat} />
      </group>

      {/* Lower Relic: Woven Carpet Plinth & Classical Isolation Colonnade */}
      <group ref={colonnadeGroupRef}>
        <mesh position={[0, 0, 0]} geometry={plinthGeo} material={obsidianMat} />
        <mesh position={[0, 0.075, 0]} geometry={carpetGeo} material={carpetMat} />
        {/* Thin burnished-gold gallery trim ring around plinth */}
        <mesh position={[0, 0.072, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <torusGeometry args={[1.48, 0.014, 12, 84]} />
        </mesh>

        {/* 8 pale alabaster classical columns */}
        <instancedMesh
          ref={ivoryShaftsRef}
          args={[columnGeo, alabasterMat, IVORY_COLUMN_COUNT]}
          frustumCulled={false}
        />
        <instancedMesh
          ref={ivoryCapsRef}
          args={[abacusGeo, alabasterMat, IVORY_COLUMN_COUNT]}
          frustumCulled={false}
        />

        {/* 1 solitary burnished-gold pillar standing apart in the foreground */}
        <group ref={goldPillarRef} position={[0, 0.08, 0.65]}>
          <mesh geometry={columnGeo} material={solitaryGoldMat} />
          <mesh position={[0, 1.26, 0]} geometry={abacusGeo} material={solitaryGoldMat} />
        </group>
      </group>
    </group>
  );
}
