"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

const THREAD_COUNT = 12;
const CURVE_POINTS = 12;
const TUBULAR_SEGMENTS = 64;
const RADIAL_SEGMENTS = 7;

interface ThreadConfig {
  color: string;
  emissive: string;
  xStart: number;
  xEnd: number;
  baseRadius: number;
  turns: number;
  phaseOffset: number;
  unwindAngle: number;
  unwindSpread: number;
  thickness: number;
}

const THREAD_CONFIGS: ThreadConfig[] = Array.from({ length: THREAD_COUNT }, (_, i) => {
  const paletteIdx = i % 3;
  const color = paletteIdx === 0 ? "#F0C66B" : paletteIdx === 1 ? "#FF7F2A" : "#FFF1D6";
  const emissive = paletteIdx === 0 ? "#C9922E" : paletteIdx === 1 ? "#E86A17" : "#D4A853";
  return {
    color,
    emissive,
    xStart: -1.75 + i * 0.17,
    xEnd: 0.72 + i * 0.16,
    baseRadius: 0.18 + (i % 3) * 0.042,
    turns: 2.3 + (i % 2) * 0.65,
    phaseOffset: (i / THREAD_COUNT) * Math.PI * 2,
    unwindAngle: (i / THREAD_COUNT) * Math.PI * 2 + 0.35,
    unwindSpread: 1.45 + (i % 4) * 0.38,
    thickness: paletteIdx === 2 ? 0.0085 : paletteIdx === 1 ? 0.012 : 0.015,
  };
});

function buildThreadPoints(
  cfg: ThreadConfig,
  unwind: number,
  time: number,
  targetPoints: THREE.Vector3[]
) {
  const ease = unwind * unwind * (3 - 2 * unwind);

  for (let p = 0; p < CURVE_POINTS; p++) {
    const u = p / (CURVE_POINTS - 1);
    const angle = cfg.phaseOffset + u * Math.PI * 2 * cfg.turns * (1 - ease * 0.58);

    const radialExpand =
      cfg.baseRadius + ease * cfg.unwindSpread * (0.42 + Math.sin(u * Math.PI) * 0.92);
    const wave = Math.sin(time * 1.5 + u * 6 + cfg.phaseOffset) * (0.018 + ease * 0.11);

    const xBase = THREE.MathUtils.lerp(cfg.xStart, cfg.xEnd, u);
    const xDrift = (u - 0.5) * ease * 1.85;
    const x = xBase + xDrift;

    const dirY = Math.sin(cfg.unwindAngle) * ease * 0.85;
    const dirZ = Math.cos(cfg.unwindAngle) * ease * 0.7;

    const y = Math.sin(angle) * radialExpand + dirY + wave + 0.06;
    const z = Math.cos(angle) * radialExpand + dirZ + wave * 0.65;

    targetPoints[p].set(x, y, z);
  }
}

export default function DisentangleThreads() {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastUnwindRef = useRef(-1);

  const { materials, pointBuffers, curves, initialGeometries } = useMemo(() => {
    const mats = THREAD_CONFIGS.map(
      (cfg) =>
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          emissive: cfg.emissive,
          emissiveIntensity: 0.95,
          roughness: 0.22,
          metalness: 0.82,
          transparent: true,
          opacity: 0.94,
        })
    );

    const buffers = THREAD_CONFIGS.map(() =>
      Array.from({ length: CURVE_POINTS }, () => new THREE.Vector3())
    );

    const crvs = buffers.map((pts, i) => {
      buildThreadPoints(THREAD_CONFIGS[i], 0, 0, pts);
      return new THREE.CatmullRomCurve3(pts);
    });

    const geos = crvs.map(
      (curve, i) =>
        new THREE.TubeGeometry(
          curve,
          TUBULAR_SEGMENTS,
          THREAD_CONFIGS[i].thickness,
          RADIAL_SEGMENTS,
          false
        )
    );

    return {
      materials: mats,
      pointBuffers: buffers,
      curves: crvs,
      initialGeometries: geos,
    };
  }, []);

  useEffect(() => {
    const meshes = meshRefs.current;
    return () => {
      materials.forEach((m) => m.dispose());
      meshes.forEach((mesh) => {
        if (mesh?.geometry) mesh.geometry.dispose();
      });
    };
  }, [materials]);

  useFrame((state) => {
    const s4 = THREE.MathUtils.clamp(scrollStore.s4, 0, 1);
    const s5 = THREE.MathUtils.clamp(scrollStore.s5, 0, 1);

    const fadeOut = 1 - THREE.MathUtils.smoothstep(s5, 0.02, 0.25);
    const fadeIn = THREE.MathUtils.smoothstep(s4, 0.0, 0.08);
    const opacity = fadeIn * fadeOut;

    const visible = opacity > 0.01;
    for (let i = 0; i < THREAD_COUNT; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      mesh.visible = visible;
      materials[i].opacity = opacity * 0.94;
    }
    if (!visible) return;

    const t = state.clock.getElapsedTime();
    const quantizedKey = Math.round(s4 * 120) + Math.round(t * 18) * 0.0001;
    if (Math.abs(quantizedKey - lastUnwindRef.current) < 0.00005) return;
    lastUnwindRef.current = quantizedKey;

    for (let i = 0; i < THREAD_COUNT; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      buildThreadPoints(THREAD_CONFIGS[i], s4, t, pointBuffers[i]);
      const nextGeo = new THREE.TubeGeometry(
        curves[i],
        TUBULAR_SEGMENTS,
        THREAD_CONFIGS[i].thickness,
        RADIAL_SEGMENTS,
        false
      );
      mesh.geometry.dispose();
      mesh.geometry = nextGeo;
    }
  });

  return (
    <group>
      {THREAD_CONFIGS.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          geometry={initialGeometries[i]}
          material={materials[i]}
        />
      ))}
    </group>
  );
}
