"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { canvasToDataTexture } from "@/lib/canvasTexture";
import { smoothScroll } from "@/lib/scrollStore";

const THREAD_COUNT = 10;
const CURVE_POINTS = 14;
const TUBULAR_SEGMENTS = 44;
const RADIAL_SEGMENTS = 6;
const BEAD_PER_THREAD = 3;

function createBraidedSilkBumpTexture(): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 128);

  // Diagonal braided rope weave pattern
  ctx.strokeStyle = "#d8d8d8";
  ctx.lineWidth = 10;
  for (let x = -128; x < 384; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 128, 128);
    ctx.stroke();
  }
  ctx.strokeStyle = "#3c3c3c";
  ctx.lineWidth = 4;
  for (let x = -128; x < 384; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x + 14, 0);
    ctx.lineTo(x + 142, 128);
    ctx.stroke();
  }

  return canvasToDataTexture(canvas, {
    wrap: THREE.RepeatWrapping,
    repeat: [36, 2],
  });
}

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

// 10 varying-gauge braided silk & metallic filigree cords (restrained, architectural unwind!)
const THREAD_CONFIGS: ThreadConfig[] = Array.from({ length: THREAD_COUNT }, (_, i) => {
  const tier = i % 3;
  const color = tier === 0 ? "#F5D07E" : tier === 1 ? "#FF8A38" : "#FAF2E2";
  const emissive = tier === 0 ? "#A87922" : tier === 1 ? "#D04E08" : "#B89042";
  return {
    color,
    emissive,
    xStart: -1.45 + i * 0.14,
    xEnd: 0.95 + i * 0.13,
    baseRadius: 0.155 + (i % 3) * 0.026,
    turns: 2.1 + (i % 2) * 0.55,
    phaseOffset: (i / THREAD_COUNT) * Math.PI * 2,
    unwindSpread: 0.38 + (i % 4) * 0.13,
    thickness: tier === 0 ? 0.0085 : tier === 1 ? 0.0062 : 0.0046,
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
    const angle = cfg.phaseOffset + u * Math.PI * 2 * cfg.turns * (1 - ease * 0.6);
    const envelope = Math.sin(u * Math.PI);

    const radial = cfg.baseRadius + ease * cfg.unwindSpread * (0.32 + envelope * 0.88);
    const ripple = Math.sin(time * 0.45 + u * 4.5 + cfg.phaseOffset) * (0.006 + ease * 0.022);

    const x = THREE.MathUtils.lerp(cfg.xStart, cfg.xEnd, u) + (u - 0.5) * ease * 0.42;
    const y = Math.sin(angle) * radial + ripple + 0.07;
    const z = Math.cos(angle) * radial * 0.8 + ripple * 0.5;

    targetPoints[p].set(x, y, z);
  }
}

const RADIAL_COS = Array.from({ length: RADIAL_SEGMENTS + 1 }, (_, j) =>
  -Math.cos((j / RADIAL_SEGMENTS) * Math.PI * 2)
);
const RADIAL_SIN = Array.from({ length: RADIAL_SEGMENTS + 1 }, (_, j) =>
  Math.sin((j / RADIAL_SEGMENTS) * Math.PI * 2)
);

function updateTubeGeometryInPlace(
  geometry: THREE.BufferGeometry,
  curve: THREE.CatmullRomCurve3,
  radius: number,
  pointScratch: THREE.Vector3
) {
  const frames = curve.computeFrenetFrames(TUBULAR_SEGMENTS, false);
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const normAttr = geometry.getAttribute("normal") as THREE.BufferAttribute;

  let vIdx = 0;
  for (let i = 0; i <= TUBULAR_SEGMENTS; i++) {
    curve.getPointAt(i / TUBULAR_SEGMENTS, pointScratch);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= RADIAL_SEGMENTS; j++) {
      const cos = RADIAL_COS[j];
      const sin = RADIAL_SIN[j];
      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;
      normAttr.setXYZ(vIdx, nx, ny, nz);
      posAttr.setXYZ(
        vIdx,
        pointScratch.x + radius * nx,
        pointScratch.y + radius * ny,
        pointScratch.z + radius * nz
      );
      vIdx++;
    }
  }
  posAttr.needsUpdate = true;
  normAttr.needsUpdate = true;
}

export default function DisentangleThreads() {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const knotsRef = useRef<THREE.InstancedMesh>(null);
  const lastUnwindStepRef = useRef(-1);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pointScratch = useMemo(() => new THREE.Vector3(), []);

  const { braidedBumpTex, materials, knotGeo, knotMat, pointBuffers, curves, initialGeometries } =
    useMemo(() => {
      const bTex = createBraidedSilkBumpTexture();

      const mats = THREAD_CONFIGS.map(
        (cfg) =>
          new THREE.MeshStandardMaterial({
            color: cfg.color,
            emissive: cfg.emissive,
            emissiveIntensity: 0.55,
            bumpMap: bTex,
            bumpScale: 0.008,
            roughness: 0.24,
            metalness: 0.88,
            transparent: true,
            opacity: 0.92,
          })
      );

      // Tiny sculpted gold filigree tension-knot beads that glide along the unwinding silk cords
      const kGeo = new THREE.OctahedronGeometry(0.022, 1);
      const kMat = new THREE.MeshStandardMaterial({
        color: "#F5D07E",
        emissive: "#E86A17",
        emissiveIntensity: 0.6,
        roughness: 0.18,
        metalness: 0.95,
        transparent: true,
        opacity: 0.92,
      });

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
        braidedBumpTex: bTex,
        materials: mats,
        knotGeo: kGeo,
        knotMat: kMat,
        pointBuffers: buffers,
        curves: crvs,
        initialGeometries: geos,
      };
    }, []);

  useEffect(() => {
    const meshes = meshRefs.current;
    return () => {
      braidedBumpTex.dispose();
      materials.forEach((m) => m.dispose());
      knotGeo.dispose();
      knotMat.dispose();
      meshes.forEach((mesh) => {
        if (mesh?.geometry) mesh.geometry.dispose();
      });
    };
  }, [braidedBumpTex, materials, knotGeo, knotMat]);

  useFrame((state) => {
    const s2 = smoothScroll.s2;
    const s4 = smoothScroll.s4;
    const s5 = smoothScroll.s5;
    const s7 = smoothScroll.s7;

    // Presence mirrors the rifle across Chapter II (preview), IV (unwind), V (dissolve), and VII (unified balance)
    const p2 = THREE.MathUtils.smoothstep(s2, 0.04, 0.22) * (1 - THREE.MathUtils.smoothstep(s2, 0.78, 0.98)) * 0.72;
    const p4 = THREE.MathUtils.smoothstep(s4, 0.02, 0.16) * (1 - THREE.MathUtils.smoothstep(s4, 0.88, 1.0));
    const p5 = THREE.MathUtils.smoothstep(s5, 0.0, 0.08) * (1 - THREE.MathUtils.smoothstep(s5, 0.25, 0.68));
    const p7 = THREE.MathUtils.smoothstep(s7, 0.12, 0.55) * 0.62;

    const opacity = Math.max(p2, p4, p5, p7);

    const visible = opacity > 0.01;
    for (let i = 0; i < THREAD_COUNT; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      mesh.visible = visible;
      materials[i].opacity = opacity * 0.92;
    }
    if (knotsRef.current) {
      knotsRef.current.visible = visible;
      knotMat.opacity = opacity * 0.95;
    }
    if (!visible) return;

    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.018;
    }

    // Coiled in Chapter II, smoothly unwinding across Chapter IV, fully released into Chapter V, gently poised in Chapter VII
    let unwindProgress = 0.08;
    if (p5 >= p4 && p5 > 0.05) {
      unwindProgress = THREE.MathUtils.lerp(0.85, 1.0, THREE.MathUtils.smoothstep(s5, 0.0, 0.55));
    } else if (p4 >= p2 && p4 > 0.05) {
      unwindProgress = THREE.MathUtils.smoothstep(s4, 0.12, 0.82);
    } else if (p7 > 0.05) {
      unwindProgress = 0.42;
    } else if (p2 > 0.05) {
      unwindProgress = THREE.MathUtils.smoothstep(s2, 0.2, 0.85) * 0.28;
    }

    const unwindStep = Math.round(unwindProgress * 80);
    if (unwindStep === lastUnwindStepRef.current) return;
    lastUnwindStepRef.current = unwindStep;

    let beadIdx = 0;
    for (let i = 0; i < THREAD_COUNT; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      buildThreadPoints(THREAD_CONFIGS[i], unwindProgress, 0, pointBuffers[i]);
      curves[i].updateArcLengths();
      updateTubeGeometryInPlace(
        mesh.geometry,
        curves[i],
        THREAD_CONFIGS[i].thickness,
        pointScratch
      );

      if (knotsRef.current) {
        for (let b = 0; b < BEAD_PER_THREAD; b++) {
          const u = THREE.MathUtils.clamp(0.2 + b * 0.3 + unwindProgress * 0.08, 0.08, 0.92);
          curves[i].getPoint(u, pointScratch);
          dummy.position.copy(pointScratch);
          dummy.rotation.set(b * 0.6 + unwindProgress * 1.4, i * 0.4 + unwindProgress, 0);
          dummy.scale.setScalar(0.85 + (b % 2) * 0.3);
          dummy.updateMatrix();
          knotsRef.current.setMatrixAt(beadIdx++, dummy.matrix);
        }
      }
    }
    if (knotsRef.current) {
      knotsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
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
      <instancedMesh
        ref={knotsRef}
        args={[knotGeo, knotMat, THREAD_COUNT * BEAD_PER_THREAD]}
      />
    </group>
  );
}
