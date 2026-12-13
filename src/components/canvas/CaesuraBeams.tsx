"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { canvasToDataTexture } from "@/lib/canvasTexture";
import { smoothSlotProgress } from "@/lib/scrollStore";

interface MonolithSegDef {
  width: number;
  baseX: number;
  driftX: number;
  accent?: boolean;
}

interface MonolithRowDef {
  y: number;
  segments: MonolithSegDef[];
}

// 5 monumental beveled brass & obsidian architectural slabs:
// Closed solid block on Technique 13 (unbroken lowercase & zero punctuation),
// fracturing smoothly into wide illuminated physical caesura voids on Technique 14.
const MONOLITH_ROWS: MonolithRowDef[] = [
  {
    y: 0.96,
    segments: [
      { width: 0.96, baseX: -0.5, driftX: -0.26 },
      { width: 0.96, baseX: 0.5, driftX: 0.26 },
    ],
  },
  {
    y: 0.48,
    segments: [
      { width: 0.62, baseX: -0.68, driftX: -0.34 },
      { width: 0.62, baseX: 0.0, driftX: 0.0 },
      { width: 0.62, baseX: 0.68, driftX: 0.34 },
    ],
  },
  {
    y: 0.0,
    segments: [
      { width: 0.54, baseX: -0.72, driftX: -0.36 },
      { width: 0.84, baseX: 0.0, driftX: 0.02, accent: true },
      { width: 0.54, baseX: 0.72, driftX: 0.36 },
    ],
  },
  {
    y: -0.48,
    segments: [
      { width: 0.82, baseX: -0.56, driftX: -0.3 },
      { width: 1.06, baseX: 0.42, driftX: 0.28 },
    ],
  },
  {
    y: -0.96,
    segments: [
      { width: 0.6, baseX: -0.68, driftX: -0.32, accent: true },
      { width: 0.66, baseX: 0.0, driftX: 0.0, accent: true },
      { width: 0.6, baseX: 0.68, driftX: 0.32, accent: true },
    ],
  },
];

function createBrushedBrassTexture(): {
  map: THREE.DataTexture;
  bumpMap: THREE.DataTexture;
} {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.scale(0.5, 0.5);

  const b = document.createElement("canvas");
  b.width = 256;
  b.height = 64;
  const bCtx = b.getContext("2d")!;
  bCtx.scale(0.5, 0.5);

  ctx.fillStyle = "#D4A44C";
  ctx.fillRect(0, 0, 512, 128);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 512, 128);

  for (let y = 0; y < 128; y += 2) {
    const bright = y % 4 === 0;
    ctx.fillStyle = bright ? "rgba(255, 244, 206, 0.18)" : "rgba(48, 28, 6, 0.12)";
    ctx.fillRect(0, y, 512, 1);
    bCtx.fillStyle = bright ? "#b0b0b0" : "#565656";
    bCtx.fillRect(0, y, 512, 1);
  }

  const map = canvasToDataTexture(c, { srgb: true, wrap: THREE.RepeatWrapping });
  const bumpMap = canvasToDataTexture(b, { wrap: THREE.RepeatWrapping });
  return { map, bumpMap };
}

// Solo Museum Hero Sculpture for Chapter VIII Beats 1-3 (Lowercase Unbroken Block -> Wide Internal Caesuras):
// Five monumental chamfered brushed-brass & mirror-obsidian kinetic monoliths splitting smoothly along glowing gold tracks.
export default function CaesuraBeams() {
  const segRefs = useRef<(THREE.Group | null)[][]>(
    MONOLITH_ROWS.map((row) => row.segments.map(() => null))
  );
  const trackRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rootGroupRef = useRef<THREE.Group>(null);

  const {
    unitSlabGeo,
    capGeo,
    trackGeo,
    brassMat,
    obsidianInlayMat,
    accentCapMat,
    accentSlabMat,
    trackMat,
    textures,
  } = useMemo(() => {
    const { map: bMap, bumpMap: bBump } = createBrushedBrassTexture();

    // Heavy architectural octagonal-chamfer slab profile (unit length 1 along X)
    const profile = new THREE.Shape();
    const h = 0.165;
    const d = 0.22;
    const c = 0.032;
    profile.moveTo(-d / 2 + c, -h / 2);
    profile.lineTo(d / 2 - c, -h / 2);
    profile.lineTo(d / 2, -h / 2 + c);
    profile.lineTo(d / 2, h / 2 - c);
    profile.lineTo(d / 2 - c, h / 2);
    profile.lineTo(-d / 2 + c, h / 2);
    profile.lineTo(-d / 2, h / 2 - c);
    profile.lineTo(-d / 2, -h / 2 + c);
    profile.closePath();

    const sGeo = new THREE.ExtrudeGeometry(profile, {
      depth: 1.0,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 5,
    });
    sGeo.rotateY(Math.PI / 2);
    sGeo.translate(-0.5, 0, 0);
    sGeo.computeVertexNormals();

    // Precision milled end-cap fracture collar
    const cGeo = new THREE.BoxGeometry(0.032, 0.185, 0.242);

    // Fine glowing gold hairline caesura tension rail
    const tGeo = new THREE.BoxGeometry(2.65, 0.012, 0.012);

    const bMat = new THREE.MeshStandardMaterial({
      map: bMap,
      bumpMap: bBump,
      bumpScale: 0.008,
      color: "#F5D282",
      emissive: "#8E5E14",
      emissiveIntensity: 0.3,
      metalness: 0.94,
      roughness: 0.16,
    });

    const obMat = new THREE.MeshPhysicalMaterial({
      color: "#15110E",
      metalness: 0.78,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });

    const acCapMat = new THREE.MeshStandardMaterial({
      color: "#FF8A38",
      emissive: "#CC520C",
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.18,
    });

    const acSlabMat = new THREE.MeshStandardMaterial({
      map: bMap,
      bumpMap: bBump,
      bumpScale: 0.008,
      color: "#F8DC90",
      emissive: "#C85C12",
      emissiveIntensity: 0.36,
      metalness: 0.95,
      roughness: 0.15,
    });

    const trMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#C4841E",
      emissiveIntensity: 0.48,
      metalness: 0.92,
      roughness: 0.18,
      transparent: true,
      opacity: 0.2,
    });

    return {
      unitSlabGeo: sGeo,
      capGeo: cGeo,
      trackGeo: tGeo,
      brassMat: bMat,
      obsidianInlayMat: obMat,
      accentCapMat: acCapMat,
      accentSlabMat: acSlabMat,
      trackMat: trMat,
      textures: [bMap, bBump],
    };
  }, []);

  useEffect(() => {
    return () => {
      unitSlabGeo.dispose();
      capGeo.dispose();
      trackGeo.dispose();
      brassMat.dispose();
      obsidianInlayMat.dispose();
      accentCapMat.dispose();
      accentSlabMat.dispose();
      trackMat.dispose();
      textures.forEach((t) => t.dispose());
    };
  }, [
    unitSlabGeo,
    capGeo,
    trackGeo,
    brassMat,
    obsidianInlayMat,
    accentCapMat,
    accentSlabMat,
    trackMat,
    textures,
  ]);

  useFrame((state) => {
    const u = smoothSlotProgress["ch8-caesura"];
    if (u <= 0.001 || u >= 0.999) return;
    const t = state.clock.getElapsedTime();
    // Fused unbroken block through Opener (u ~ 0.17) & Tech 13 (u ~ 0.50); slowly fractures wide open across 90vh of scroll into Tech 14 (u ~ 0.83)
    const splitOpen = THREE.MathUtils.smoothstep(u, 0.52, 0.82);

    if (rootGroupRef.current) {
      rootGroupRef.current.rotation.y = -0.28 + Math.sin(t * 0.16) * 0.025;
      rootGroupRef.current.rotation.x = 0.08;
    }

    trackMat.opacity = THREE.MathUtils.lerp(0.12, 0.72, splitOpen);

    MONOLITH_ROWS.forEach((row, rIdx) => {
      const floatY = Math.sin(t * 0.3 + rIdx * 0.6) * 0.012 * splitOpen;
      row.segments.forEach((seg, sIdx) => {
        const grp = segRefs.current[rIdx]?.[sIdx];
        if (!grp) return;
        const x = seg.baseX + seg.driftX * splitOpen;
        const z = (rIdx % 2 === 0 ? 1 : -1) * 0.08 * splitOpen;
        grp.position.set(x, row.y + floatY, z);
      });

      const tr = trackRefs.current[rIdx];
      if (tr) {
        tr.scale.x = THREE.MathUtils.lerp(0.7, 1.04, splitOpen);
      }
    });
  });

  return (
    <group ref={rootGroupRef}>
      <pointLight position={[0.4, 0.5, 2.2]} color="#FFE2A4" intensity={2.8} distance={6.0} />

      {MONOLITH_ROWS.map((row, rIdx) => (
        <group key={rIdx}>
          <mesh
            ref={(el) => {
              trackRefs.current[rIdx] = el;
            }}
            position={[0, row.y, -0.13]}
            geometry={trackGeo}
            material={trackMat}
          />

          {row.segments.map((seg, sIdx) => (
            <group
              key={sIdx}
              ref={(el) => {
                if (segRefs.current[rIdx]) segRefs.current[rIdx][sIdx] = el;
              }}
              position={[seg.baseX, row.y, 0]}
            >
              <mesh
                geometry={unitSlabGeo}
                material={seg.accent ? accentSlabMat : brassMat}
                scale={[seg.width, 1, 1]}
              />
              {/* Mirror-obsidian architectural inlay recessed along the front face */}
              <mesh position={[0, 0, 0.115]} material={obsidianInlayMat}>
                <boxGeometry args={[Math.max(0.12, seg.width - 0.08), 0.056, 0.014]} />
              </mesh>
              {/* Milled end-cap fracture collars */}
              <mesh
                position={[-seg.width / 2, 0, 0]}
                geometry={capGeo}
                material={seg.accent ? accentCapMat : brassMat}
              />
              <mesh
                position={[seg.width / 2, 0, 0]}
                geometry={capGeo}
                material={seg.accent ? accentCapMat : brassMat}
              />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}
