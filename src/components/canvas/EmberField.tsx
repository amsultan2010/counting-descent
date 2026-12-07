"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

const EMBER_COUNT = 220;

function seeded(n: number): number {
  const s = Math.sin(n * 78.233 + 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

export default function EmberField() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { geometry, material, particles } = useMemo(() => {
    const geo = new THREE.OctahedronGeometry(0.018, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: "#FFFFFF",
      transparent: true,
      opacity: 0.72,
    });

    const list = Array.from({ length: EMBER_COUNT }, (_, i) => ({
      x: (seeded(i + 1) - 0.5) * 14,
      y: (seeded(i + 201) - 0.5) * 9,
      z: (seeded(i + 401) - 0.5) * 8 - 1.5,
      speedY: 0.08 + seeded(i + 601) * 0.2,
      driftX: (seeded(i + 801) - 0.5) * 0.16,
      phase: seeded(i + 1001) * Math.PI * 2,
      scale: 0.45 + seeded(i + 1201) * 1.1,
      isOrange: seeded(i + 1401) > 0.55,
    }));

    return { geometry: geo, material: mat, particles: list };
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const gold = new THREE.Color("#D4A853");
    const orange = new THREE.Color("#FF7F2A");
    for (let i = 0; i < EMBER_COUNT; i++) {
      mesh.setColorAt(i, particles[i].isOrange ? orange : gold);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [particles]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    // Upward surge as Chapter 1 transitions into Chapter 2, plus subtle response to scroll velocity
    const heroBurst = Math.sin(THREE.MathUtils.clamp(scrollStore.s1, 0, 1) * Math.PI) * 1.4;
    const velPush = THREE.MathUtils.clamp(scrollStore.scrollVelocity * 0.0025, -0.6, 0.6);

    for (let i = 0; i < EMBER_COUNT; i++) {
      const p = particles[i];
      p.y += (p.speedY + heroBurst * 0.65 + Math.abs(velPush) * 0.5) * dt;
      if (p.y > 4.8) p.y = -4.8;
      if (p.y < -4.8) p.y = 4.8;

      const x = p.x + Math.sin(t * 0.45 + p.phase) * 0.25 + p.driftX * Math.cos(t * 0.3);
      const z = p.z + Math.cos(t * 0.35 + p.phase) * 0.15;
      const pulse = p.scale * (0.75 + Math.sin(t * 1.5 + p.phase) * 0.25);

      dummy.position.set(x, p.y, z);
      dummy.rotation.set(t * 0.4 + p.phase, t * 0.3, 0);
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, EMBER_COUNT]} />;
}
