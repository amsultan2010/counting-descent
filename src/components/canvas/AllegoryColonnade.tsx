"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { canvasToDataTexture } from "@/lib/canvasTexture";
import { smoothSlotProgress } from "@/lib/scrollStore";

const IVORY_COLUMN_COUNT = 8;

function createWovenCarpetTextures(): {
  map: THREE.DataTexture;
  bumpMap: THREE.DataTexture;
} {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.scale(0.5, 0.5);

  const b = document.createElement("canvas");
  b.width = 512;
  b.height = 512;
  const bCtx = b.getContext("2d")!;
  bCtx.scale(0.5, 0.5);

  ctx.fillStyle = "#241B14";
  ctx.fillRect(0, 0, 1024, 1024);
  bCtx.fillStyle = "#707070";
  bCtx.fillRect(0, 0, 1024, 1024);

  // Fine herringbone woven tapestry carpet fibers
  for (let y = 0; y < 1024; y += 8) {
    for (let x = 0; x < 1024; x += 8) {
      const weave = ((x + y) / 8) % 2 === 0;
      ctx.fillStyle = weave ? "rgba(196, 146, 70, 0.28)" : "rgba(44, 30, 18, 0.5)";
      ctx.fillRect(x, y, 7, 4);
      bCtx.fillStyle = weave ? "#c4c4c4" : "#3a3a3a";
      bCtx.fillRect(x, y, 7, 4);
    }
  }

  // Concentric woven gold border rings matching the circular gallery plinth
  ctx.strokeStyle = "rgba(243, 206, 122, 0.52)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(512, 512, 456, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(232, 106, 23, 0.42)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(512, 512, 424, 0, Math.PI * 2);
  ctx.stroke();

  const map = canvasToDataTexture(c, { srgb: true, anisotropy: 4 });
  const bumpMap = canvasToDataTexture(b);
  return { map, bumpMap };
}

// Build a genuinely 16-fluted classical Doric column geometry with Attic torus base,
// concave sculpted flutes along a tapered entasis shaft, and flared echinus capital.
function createFlutedDoricColumnGeometry(): THREE.BufferGeometry {
  const radialSegs = 64; // 4 verts per flute across 16 classical Doric flutes
  const heightSegs = 40;
  const totalH = 1.46;

  const positions: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    const y = v * totalH;

    // Classical architectural profile radius + flute depth envelope
    let baseR = 0.082;
    let fluteAmp = 0;

    if (v < 0.04) {
      baseR = 0.132; // square-ish base foot collar
    } else if (v < 0.085) {
      // Lower Attic torus molding
      const t = (v - 0.04) / 0.045;
      baseR = 0.114 + Math.sin(t * Math.PI) * 0.018;
    } else if (v < 0.125) {
      // Scotia cove
      const t = (v - 0.085) / 0.04;
      baseR = 0.104 - Math.sin(t * Math.PI) * 0.012;
    } else if (v < 0.16) {
      // Upper torus ring
      const t = (v - 0.125) / 0.035;
      baseR = 0.098 + Math.sin(t * Math.PI) * 0.01;
    } else if (v < 0.89) {
      // Tapered entasis shaft with 16 sculpted concave Doric flutes
      const t = (v - 0.16) / 0.73;
      const entasis = Math.sin(t * Math.PI) * 0.006;
      baseR = THREE.MathUtils.lerp(0.086, 0.068, t) + entasis;
      // Smoothly feather flutes in and out at top and bottom of shaft
      const fluteEnv = Math.sin(Math.min(t / 0.08, 1) * Math.PI * 0.5) *
        Math.sin(Math.min((1 - t) / 0.08, 1) * Math.PI * 0.5);
      fluteAmp = 0.0085 * fluteEnv;
    } else if (v < 0.92) {
      // Astragal necking collar ring
      baseR = 0.078;
    } else {
      // Flared Doric echinus cushion capital
      const t = (v - 0.92) / 0.08;
      baseR = THREE.MathUtils.lerp(0.072, 0.118, Math.pow(t, 0.72));
    }

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2;
      // Sharp Doric arris ridges between concave flutes
      const flute = -Math.abs(Math.sin(theta * 8)) * fluteAmp;
      const r = baseR + flute;
      positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
    }
  }

  const stride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Solo Museum Hero Sculpture for Chapter VI Beats 3-5 ("seeing no one who looked like him" -> "don't see anyone who looks like me"):
// Stepped Obsidian & Woven-Carpet Plinth topped by a curved colonnade of 8 genuinely fluted alabaster Doric columns
// united by a curved marble architrave, flanking 1 solitary burnished 24k gold column standing apart in foreground spotlight.
export default function AllegoryColonnade() {
  const colonnadeGroupRef = useRef<THREE.Group>(null);
  const goldPillarRef = useRef<THREE.Group>(null);
  const ivoryShaftsRef = useRef<THREE.InstancedMesh>(null);
  const ivoryCapsRef = useRef<THREE.InstancedMesh>(null);

  const {
    columnGeo,
    abacusGeo,
    architraveGeo,
    lowerPlinthGeo,
    upperPlinthGeo,
    carpetGeo,
    goldMat,
    obsidianMat,
    carpetMat,
    alabasterMat,
    solitaryGoldMat,
    textures,
  } = useMemo(() => {
    const { map: carpetMap, bumpMap: carpetBump } = createWovenCarpetTextures();

    const cGeo = createFlutedDoricColumnGeometry();
    const abGeo = new THREE.BoxGeometry(0.25, 0.056, 0.25);

    // Curved classical marble entablature architrave crowning the 8 pale columns
    const archCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 24 }, (_, i) => {
        const a = THREE.MathUtils.lerp(-1.38, 1.38, i / 23);
        const r = 1.24;
        return new THREE.Vector3(Math.sin(a) * r, 0, -Math.cos(a) * r + 0.26);
      })
    );
    const arcGeo = new THREE.TubeGeometry(archCurve, 64, 0.075, 12, false);
    arcGeo.scale(1, 1.35, 1);

    // Double-stepped obsidian gallery plinth + inlaid woven carpet deck
    const lPlinth = new THREE.CylinderGeometry(1.74, 1.84, 0.14, 96);
    const uPlinth = new THREE.CylinderGeometry(1.56, 1.62, 0.12, 96);
    const cpGeo = new THREE.CylinderGeometry(1.48, 1.48, 0.03, 96);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F7D88A",
      emissive: "#785010",
      emissiveIntensity: 0.22,
      metalness: 0.96,
      roughness: 0.15,
    });

    const obMat = new THREE.MeshStandardMaterial({
      color: "#151210",
      metalness: 0.74,
      roughness: 0.22,
    });

    const cpMat = new THREE.MeshStandardMaterial({
      map: carpetMap,
      bumpMap: carpetBump,
      bumpScale: 0.022,
      roughness: 0.84,
      metalness: 0.06,
    });

    const alMat = new THREE.MeshStandardMaterial({
      color: "#E4DACC",
      roughness: 0.36,
      metalness: 0.06,
    });

    const sgMat = new THREE.MeshStandardMaterial({
      color: "#F8DA8C",
      emissive: "#D46414",
      emissiveIntensity: 0.38,
      metalness: 0.96,
      roughness: 0.14,
    });

    return {
      columnGeo: cGeo,
      abacusGeo: abGeo,
      architraveGeo: arcGeo,
      lowerPlinthGeo: lPlinth,
      upperPlinthGeo: uPlinth,
      carpetGeo: cpGeo,
      goldMat: gMat,
      obsidianMat: obMat,
      carpetMat: cpMat,
      alabasterMat: alMat,
      solitaryGoldMat: sgMat,
      textures: [carpetMap, carpetBump],
    };
  }, []);

  useEffect(() => {
    const shafts = ivoryShaftsRef.current;
    const caps = ivoryCapsRef.current;
    if (!shafts || !caps) return;

    const dummy = new THREE.Object3D();
    const angles = [-1.32, -1.03, -0.74, -0.45, 0.45, 0.74, 1.03, 1.32];
    for (let i = 0; i < IVORY_COLUMN_COUNT; i++) {
      const a = angles[i];
      const r = 1.24;
      const x = Math.sin(a) * r;
      const z = -Math.cos(a) * r + 0.26;

      dummy.position.set(x, 0.14, z);
      dummy.rotation.set(0, a, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      shafts.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 0.14 + 1.48, z);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
    }
    shafts.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      columnGeo.dispose();
      abacusGeo.dispose();
      architraveGeo.dispose();
      lowerPlinthGeo.dispose();
      upperPlinthGeo.dispose();
      carpetGeo.dispose();
      goldMat.dispose();
      obsidianMat.dispose();
      carpetMat.dispose();
      alabasterMat.dispose();
      solitaryGoldMat.dispose();
      textures.forEach((t) => t.dispose());
    };
  }, [
    columnGeo,
    abacusGeo,
    architraveGeo,
    lowerPlinthGeo,
    upperPlinthGeo,
    carpetGeo,
    goldMat,
    obsidianMat,
    carpetMat,
    alabasterMat,
    solitaryGoldMat,
    textures,
  ]);

  useFrame((state) => {
    const u = smoothSlotProgress["ch6-colonnade"];
    if (u <= 0.001 || u >= 0.999) return;
    const t = state.clock.getElapsedTime();
    const stepForward = THREE.MathUtils.smoothstep(u, 0.2, 0.65);

    if (colonnadeGroupRef.current) {
      colonnadeGroupRef.current.rotation.set(
        0.15 + stepForward * 0.09,
        -0.38 + u * 0.72 + Math.sin(t * 0.14) * 0.02,
        0
      );
    }

    if (goldPillarRef.current) {
      goldPillarRef.current.position.set(0, 0.14, 0.68 + stepForward * 0.26);
    }
  });

  return (
    <group ref={colonnadeGroupRef}>
      {/* Dedicated warm spotlight highlighting the solitary burnished-gold pillar */}
      <pointLight position={[0, 1.4, 1.5]} color="#FFAE52" intensity={2.8} distance={5.0} />

      {/* Double-stepped obsidian gallery plinth + inlaid woven carpet deck */}
      <mesh position={[0, -0.06, 0]} geometry={lowerPlinthGeo} material={obsidianMat} />
      <mesh position={[0, 0.06, 0]} geometry={upperPlinthGeo} material={obsidianMat} />
      <mesh position={[0, 0.13, 0]} geometry={carpetGeo} material={carpetMat} />

      {/* Burnished-gold inlaid rim moldings around both plinth tiers */}
      <mesh position={[0, 0.125, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
        <torusGeometry args={[1.55, 0.014, 14, 96]} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
        <torusGeometry args={[1.74, 0.014, 14, 96]} />
      </mesh>

      {/* Curved marble architrave crowning the 8 pale alabaster fluted columns */}
      <mesh position={[0, 1.68, 0]} geometry={architraveGeo} material={alabasterMat} />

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

      {/* 1 solitary burnished 24k gold fluted column standing apart in the foreground */}
      <group ref={goldPillarRef} position={[0, 0.14, 0.78]}>
        <mesh geometry={columnGeo} material={solitaryGoldMat} />
        <mesh position={[0, 1.48, 0]} geometry={abacusGeo} material={solitaryGoldMat} />
      </group>
    </group>
  );
}
