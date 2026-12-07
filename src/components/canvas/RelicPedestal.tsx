"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Brand-new 5th 3D Museum Sculpture:
// Architectural Obsidian & 24k Burnished-Gold Relic Pedestal & Rifle Cradle
// Rises smoothly beneath the resting horizontal 3D Rifle in Chapter VIII
// ("place it back where it belongs").
export default function RelicPedestal() {
  const { cradleForkGeo, obsidianMat, goldMat, brassMat } = useMemo(() => {
    // Sculpted U-shaped brass cradle fork to hold the resting rifle stock & barrel
    const forkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, -0.18),
      new THREE.Vector3(0, 0.06, -0.12),
      new THREE.Vector3(0, 0.0, 0),
      new THREE.Vector3(0, 0.06, 0.12),
      new THREE.Vector3(0, 0.24, 0.18),
    ]);
    const cGeo = new THREE.TubeGeometry(forkCurve, 28, 0.024, 12, false);

    const obsMat = new THREE.MeshStandardMaterial({
      color: "#141210",
      roughness: 0.26,
      metalness: 0.72,
    });

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F3CE7A",
      emissive: "#6E4A10",
      emissiveIntensity: 0.18,
      roughness: 0.18,
      metalness: 0.95,
    });

    const bMat = new THREE.MeshStandardMaterial({
      color: "#B88430",
      roughness: 0.28,
      metalness: 0.88,
    });

    return {
      cradleForkGeo: cGeo,
      obsidianMat: obsMat,
      goldMat: gMat,
      brassMat: bMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      cradleForkGeo.dispose();
      obsidianMat.dispose();
      goldMat.dispose();
      brassMat.dispose();
    };
  }, [cradleForkGeo, obsidianMat, goldMat, brassMat]);

  return (
    <group>
      {/* Stepped architectural obsidian plinth */}
      <mesh position={[0, -0.58, 0]} material={obsidianMat}>
        <boxGeometry args={[3.65, 0.14, 0.76]} />
      </mesh>
      <mesh position={[0, -0.44, 0]} material={obsidianMat}>
        <boxGeometry args={[3.25, 0.14, 0.62]} />
      </mesh>

      {/* Inlaid 24k gold hairline architectural trim plates */}
      <mesh position={[0, -0.51, 0]} material={goldMat}>
        <boxGeometry args={[3.68, 0.018, 0.78]} />
      </mesh>
      <mesh position={[0, -0.37, 0]} material={goldMat}>
        <boxGeometry args={[3.28, 0.018, 0.64]} />
      </mesh>

      {/* Left & Right fluted vertical brass cradle columns + sculpted U-forks */}
      {[-1.08, 0.92].map((cx, i) => (
        <group key={i} position={[cx, -0.36, 0]}>
          <mesh position={[0, 0.04, 0]} material={brassMat}>
            <cylinderGeometry args={[0.11, 0.14, 0.08, 20]} />
          </mesh>
          <mesh position={[0, 0.24, 0]} material={goldMat}>
            <cylinderGeometry args={[0.042, 0.052, 0.36, 20]} />
          </mesh>
          <mesh position={[0, 0.42, 0]} geometry={cradleForkGeo} material={goldMat} />
        </group>
      ))}
    </group>
  );
}
