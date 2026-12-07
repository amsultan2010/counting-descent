"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

const THREAD_COUNT = 8;
const CURVE_POINTS = 14;
const TUBULAR_SEGMENTS = 64;
const RADIAL_SEGMENTS = 6;

interface ThreadConfig {
  color: string;
  emissive: string;
  xStart: number;
  xEnd: number;
  baseRadius: number;
  turns: number;
  phaseOffset: number;
  unwindSpread: number;
  thickness: number;
}

// Sleek, taut, razor-fine golden & burnt-orange silk filaments (never thick spaghetti!)
const THREAD_CONFIGS: ThreadConfig[] = Array.from({ length: THREAD_COUNT }, (_, i) => {
  const isOrange = i % 2 === 1;
  return {
    color: isOrange ? "#FF8A38" : "#F3CE7A",
    emissive: isOrange ? "#C84B08" : "#9E7222",
    xStart: -1.35 + i * 0.16,
    xEnd: 1.05 + i * 0.15,
    baseRadius: 0.15 + (i % 3) * 0.028,
    turns: 2.0 + (i % 2) * 0.5,
    phaseOffset: (i / THREAD_COUNT) * Math.PI * 2,
    // Restrained, architectural unwind spread so threads stay strictly within the right-half pedestal
    unwindSpread: 0.42 + (i % 3) * 0.16,
    thickness: isOrange ? 0.0055 : 0.007,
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
    // Gradually uncoil spiral turns as user scrolls through Chapter IV
    const angle = cfg.phaseOffset + u * Math.PI * 2 * cfg.turns * (1 - ease * 0.62);
    const envelope = Math.sin(u * Math.PI);

    // Tightly bound at unwind=0; poised elliptical silk halo at unwind=1
    const radial = cfg.baseRadius + ease * cfg.unwindSpread * (0.35 + envelope * 0.85);
    const gentleRipple = Math.sin(time * 1.1 + u * 4.5 + cfg.phaseOffset) * (0.008 + ease * 0.032);

    const x = THREE.MathUtils.lerp(cfg.xStart, cfg.xEnd, u) + (u - 0.5) * ease * 0.45;
    const y = Math.sin(angle) * radial + gentleRipple + 0.06;
    const z = Math.cos(angle) * radial * 0.78 + gentleRipple * 0.5;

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
          emissiveIntensity: 0.65,
          roughness: 0.25,
          metalness: 0.88,
          transparent: true,
          opacity: 0.9,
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

    // Strictly active ONLY in Chapter IV (Inherited Shame: "a lineage")
    const fadeIn = THREE.MathUtils.smoothstep(s4, 0.0, 0.1);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(s4, 0.85, 1.0) - THREE.MathUtils.smoothstep(s5, 0.0, 0.08);
    const opacity = THREE.MathUtils.clamp(fadeIn * fadeOut, 0, 1);

    const visible = opacity > 0.01;
    for (let i = 0; i < THREAD_COUNT; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      mesh.visible = visible;
      materials[i].opacity = opacity * 0.92;
    }
    if (!visible) return;

    const t = state.clock.getElapsedTime();
    const quantizedKey = Math.round(s4 * 120) + Math.round(t * 15) * 0.0001;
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
