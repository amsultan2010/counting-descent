"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothScroll } from "@/lib/scrollStore";

interface BeamSegmentDef {
  width: number;
  baseX: number;
  driftX: number;
  accent?: boolean;
}

interface BeamRowDef {
  y: number;
  segments: BeamSegmentDef[];
}

// 7 sculpted architectural poem-line bars mirroring "a lineage" — tightly closed unbroken block at first,
// sliding apart into dramatic physical caesura voids as Technique 14 arrives, then settling calmly in Technique 15.
const BEAM_ROWS: BeamRowDef[] = [
  {
    y: 1.05,
    segments: [
      { width: 0.92, baseX: -0.48, driftX: -0.24 },
      { width: 0.88, baseX: 0.48, driftX: 0.24 },
    ],
  },
  {
    y: 0.78,
    segments: [
      { width: 0.62, baseX: -0.66, driftX: -0.34 },
      { width: 0.56, baseX: -0.02, driftX: 0.02 },
      { width: 0.56, baseX: 0.6, driftX: 0.34 },
    ],
  },
  {
    y: 0.51,
    segments: [
      { width: 0.5, baseX: -0.72, driftX: -0.36 },
      { width: 0.84, baseX: 0.0, driftX: 0.04, accent: true },
      { width: 0.44, baseX: 0.7, driftX: 0.36 },
    ],
  },
  {
    y: 0.24,
    segments: [
      { width: 0.78, baseX: -0.54, driftX: -0.32 },
      { width: 0.96, baseX: 0.39, driftX: 0.3 },
    ],
  },
  {
    y: -0.03,
    segments: [
      { width: 0.46, baseX: -0.74, driftX: -0.34 },
      { width: 0.68, baseX: -0.1, driftX: -0.02 },
      { width: 0.58, baseX: 0.6, driftX: 0.34 },
    ],
  },
  {
    y: -0.3,
    segments: [
      { width: 0.58, baseX: -0.64, driftX: -0.28, accent: true },
      { width: 1.08, baseX: 0.26, driftX: 0.28, accent: true },
    ],
  },
  {
    y: -0.57,
    segments: [
      { width: 0.56, baseX: -0.68, driftX: -0.26, accent: true },
      { width: 0.64, baseX: -0.02, driftX: 0.0, accent: true },
      { width: 0.56, baseX: 0.64, driftX: 0.26, accent: true },
    ],
  },
];

function createBrushedBrassTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#C7963E";
  ctx.fillRect(0, 0, 512, 64);

  for (let y = 0; y < 64; y += 2) {
    const alpha = y % 4 === 0 ? 0.14 : 0.08;
    ctx.fillStyle = y % 4 === 0 ? `rgba(255, 240, 195, ${alpha})` : `rgba(42, 24, 6, ${alpha})`;
    ctx.fillRect(0, y, 512, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// High-craft Chapter VIII companion sculpture floating above/behind the resting Rifle & Pedestal:
// Machined beveled brass & obsidian typographic line beams that split apart into physical caesura gaps on scroll.
export default function CaesuraBeams() {
  const segRefs = useRef<(THREE.Group | null)[][]>(
    BEAM_ROWS.map((row) => row.segments.map(() => null))
  );
  const trackRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rootGroupRef = useRef<THREE.Group>(null);

  const {
    unitBarGeo,
    capGeo,
    trackGeo,
    brassMat,
    obsidianInlayMat,
    accentCapMat,
    anaphoraBarMat,
    trackMat,
    brushedTex,
  } = useMemo(() => {
    const bTex = createBrushedBrassTexture();

    // Chamfered architectural bar cross-section extruded to unit length 1 along X
    const profile = new THREE.Shape();
    const h = 0.044;
    const d = 0.068;
    const c = 0.012;
    profile.moveTo(-d / 2 + c, -h / 2);
    profile.lineTo(d / 2 - c, -h / 2);
    profile.lineTo(d / 2, -h / 2 + c);
    profile.lineTo(d / 2, h / 2 - c);
    profile.lineTo(d / 2 - c, h / 2);
    profile.lineTo(-d / 2 + c, h / 2);
    profile.lineTo(-d / 2, h / 2 - c);
    profile.lineTo(-d / 2, -h / 2 + c);
    profile.closePath();

    const barGeo = new THREE.ExtrudeGeometry(profile, {
      depth: 1.0,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 4,
    });
    // Orient length along X centered at 0
    barGeo.rotateY(Math.PI / 2);
    barGeo.translate(-0.5, 0, 0);
    barGeo.computeVertexNormals();

    // Machined end-cap collar
    const cGeo = new THREE.BoxGeometry(0.018, 0.056, 0.082);

    // Whisper-thin horizontal gold alignment track spanning each caesura void
    const tGeo = new THREE.BoxGeometry(2.48, 0.005, 0.005);

    const bMat = new THREE.MeshStandardMaterial({
      map: bTex,
      color: "#E8C06C",
      emissive: "#5E3C0A",
      emissiveIntensity: 0.16,
      metalness: 0.94,
      roughness: 0.18,
    });

    const obMat = new THREE.MeshStandardMaterial({
      color: "#171310",
      metalness: 0.72,
      roughness: 0.24,
    });

    const acMat = new THREE.MeshStandardMaterial({
      color: "#FF8A38",
      emissive: "#B8490A",
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.2,
    });

    const anMat = new THREE.MeshStandardMaterial({
      map: bTex,
      color: "#F6D482",
      emissive: "#B85210",
      emissiveIntensity: 0.28,
      metalness: 0.95,
      roughness: 0.16,
    });

    const trMat = new THREE.MeshStandardMaterial({
      color: "#F3CE7A",
      emissive: "#A8741E",
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.22,
    });

    return {
      unitBarGeo: barGeo,
      capGeo: cGeo,
      trackGeo: tGeo,
      brassMat: bMat,
      obsidianInlayMat: obMat,
      accentCapMat: acMat,
      anaphoraBarMat: anMat,
      trackMat: trMat,
      brushedTex: bTex,
    };
  }, []);

  useEffect(() => {
    return () => {
      unitBarGeo.dispose();
      capGeo.dispose();
      trackGeo.dispose();
      brassMat.dispose();
      obsidianInlayMat.dispose();
      accentCapMat.dispose();
      anaphoraBarMat.dispose();
      trackMat.dispose();
      brushedTex.dispose();
    };
  }, [
    unitBarGeo,
    capGeo,
    trackGeo,
    brassMat,
    obsidianInlayMat,
    accentCapMat,
    anaphoraBarMat,
    trackMat,
    brushedTex,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s8 = smoothScroll.s8;

    // Technique 13 (s8 < 0.36): unbroken block; Technique 14 (0.36..0.68): physical caesuras split wide open
    const splitOpen = THREE.MathUtils.smoothstep(s8, 0.32, 0.64);
    // Technique 15 (0.68..0.92): calm active alignment
    const calmAlign = THREE.MathUtils.smoothstep(s8, 0.68, 0.9);

    if (rootGroupRef.current) {
      rootGroupRef.current.rotation.y = -0.26 + Math.sin(t * 0.28) * 0.04 * (1 - calmAlign * 0.5);
      rootGroupRef.current.rotation.x = 0.06;
    }

    trackMat.opacity = THREE.MathUtils.lerp(0.14, 0.58, splitOpen);
    anaphoraBarMat.emissiveIntensity = THREE.MathUtils.lerp(0.18, 0.55, calmAlign);

    BEAM_ROWS.forEach((row, rIdx) => {
      const rowWave = Math.sin(t * 0.7 + rIdx * 0.55) * 0.012 * splitOpen * (1 - calmAlign * 0.6);
      row.segments.forEach((seg, sIdx) => {
        const grp = segRefs.current[rIdx]?.[sIdx];
        if (!grp) return;
        const x = seg.baseX + seg.driftX * splitOpen;
        const z = ((rIdx % 2 === 0 ? 1 : -1) * 0.06 * splitOpen * (1 - calmAlign * 0.7));
        grp.position.set(x, row.y + rowWave, z);
      });

      const tr = trackRefs.current[rIdx];
      if (tr) {
        tr.scale.x = THREE.MathUtils.lerp(0.74, 1.08, splitOpen);
      }
    });
  });

  return (
    <group ref={rootGroupRef}>
      {BEAM_ROWS.map((row, rIdx) => (
        <group key={rIdx}>
          {/* Fine golden hairline caesura guide spanning behind each row */}
          <mesh
            ref={(el) => {
              trackRefs.current[rIdx] = el;
            }}
            position={[0, row.y, -0.055]}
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
              {/* Main chamfered machined-brass beam body */}
              <mesh
                geometry={unitBarGeo}
                material={seg.accent ? anaphoraBarMat : brassMat}
                scale={[seg.width, 1, 1]}
              />
              {/* Recessed dark obsidian center channel stripe */}
              <mesh position={[0, 0, 0.036]} material={obsidianInlayMat}>
                <boxGeometry args={[Math.max(0.08, seg.width - 0.06), 0.014, 0.008]} />
              </mesh>
              {/* Machined end-cap collars on left and right fracture faces */}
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
