"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const FRECKLE_COUNT = 54;

function seeded(n: number): number {
  const s = Math.sin(n * 91.3 + 47.1) * 43758.5453;
  return s - Math.floor(s);
}

// Sculpted antique 24k burnished-gold heirloom oval cameo locket & freckle constellation mirror
// Dedicated 3D centerpiece for Chapter V ("Passed Down": "the heirloom of her cheeks")
export default function HeirloomSculpture() {
  const frecklesRef = useRef<THREE.InstancedMesh>(null);

  const {
    outerFrameGeo,
    innerBezelGeo,
    mirrorDiscGeo,
    backPlateGeo,
    bailGeo,
    freckleGeo,
    goldMat,
    antiqueBrassMat,
    obsidianMirrorMat,
    freckleMat,
  } = useMemo(() => {
    // Sculpted oval heirloom frame (scaled smoothly into a tall museum cameo ellipse)
    const oFrame = new THREE.TorusGeometry(1.18, 0.095, 24, 72);
    oFrame.scale(0.82, 1.15, 0.72);

    const iBezel = new THREE.TorusGeometry(1.06, 0.036, 16, 64);
    iBezel.scale(0.82, 1.15, 0.85);

    const mDisc = new THREE.CylinderGeometry(1.06, 1.06, 0.045, 56);
    mDisc.rotateX(Math.PI / 2);
    mDisc.scale(0.82, 1.15, 1);

    const bPlate = new THREE.CylinderGeometry(1.14, 1.14, 0.07, 56);
    bPlate.rotateX(Math.PI / 2);
    bPlate.scale(0.82, 1.15, 1);

    // Top ornate hanging bail loop
    const bail = new THREE.TorusGeometry(0.18, 0.032, 14, 32);

    const fGeo = new THREE.SphereGeometry(0.036, 14, 14);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F3CE7A",
      emissive: "#6E4B10",
      emissiveIntensity: 0.18,
      metalness: 0.94,
      roughness: 0.18,
    });

    const aMat = new THREE.MeshStandardMaterial({
      color: "#B88430",
      metalness: 0.88,
      roughness: 0.3,
    });

    const mMat = new THREE.MeshStandardMaterial({
      color: "#1B1512",
      metalness: 0.86,
      roughness: 0.12,
    });

    const fMat = new THREE.MeshStandardMaterial({
      color: "#FF8A38",
      emissive: "#E85D0E",
      emissiveIntensity: 1.35,
      metalness: 0.25,
      roughness: 0.25,
    });

    return {
      outerFrameGeo: oFrame,
      innerBezelGeo: iBezel,
      mirrorDiscGeo: mDisc,
      backPlateGeo: bPlate,
      bailGeo: bail,
      freckleGeo: fGeo,
      goldMat: gMat,
      antiqueBrassMat: aMat,
      obsidianMirrorMat: mMat,
      freckleMat: fMat,
    };
  }, []);

  // Arrange delicate organic constellation of warm amber/terracotta freckles across the locket mirror
  useEffect(() => {
    const mesh = frecklesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const cOrange = new THREE.Color("#FF8A38");
    const cGold = new THREE.Color("#F5CE78");
    const cTerracotta = new THREE.Color("#D96226");

    for (let i = 0; i < FRECKLE_COUNT; i++) {
      // Cluster subtly across two cheek-like arcs inside the oval mirror
      const angle = seeded(i + 1) * Math.PI * 2;
      const radius = Math.sqrt(seeded(i + 101)) * 0.84;
      const x = Math.cos(angle) * radius * 0.78;
      const y = Math.sin(angle) * radius * 1.04;
      const z = 0.042 + seeded(i + 201) * 0.035;
      const sc = 0.45 + seeded(i + 301) * 1.15;

      dummy.position.set(x, y, z);
      dummy.scale.set(sc, sc, sc * 0.55);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const pick = seeded(i + 401);
      mesh.setColorAt(i, pick < 0.45 ? cOrange : pick < 0.8 ? cGold : cTerracotta);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      outerFrameGeo.dispose();
      innerBezelGeo.dispose();
      mirrorDiscGeo.dispose();
      backPlateGeo.dispose();
      bailGeo.dispose();
      freckleGeo.dispose();
      goldMat.dispose();
      antiqueBrassMat.dispose();
      obsidianMirrorMat.dispose();
      freckleMat.dispose();
    };
  }, [
    outerFrameGeo,
    innerBezelGeo,
    mirrorDiscGeo,
    backPlateGeo,
    bailGeo,
    freckleGeo,
    goldMat,
    antiqueBrassMat,
    obsidianMirrorMat,
    freckleMat,
  ]);

  // 16 subtle filigree gold pearls orbiting the outer frame
  const pearls = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return [Math.cos(a) * 1.18 * 0.82, Math.sin(a) * 1.18 * 1.15, 0.075] as [
        number,
        number,
        number,
      ];
    });
  }, []);

  return (
    <group>
      {/* Ornate sculpted gold oval locket frame */}
      <mesh geometry={outerFrameGeo} material={goldMat} />
      <mesh geometry={innerBezelGeo} material={antiqueBrassMat} position={[0, 0, 0.035]} />

      {/* Mirror & solid brass backing */}
      <mesh geometry={mirrorDiscGeo} material={obsidianMirrorMat} position={[0, 0, 0.01]} />
      <mesh geometry={backPlateGeo} material={antiqueBrassMat} position={[0, 0, -0.045]} />

      {/* Top crown finial & hanging bail loop */}
      <mesh position={[0, 1.44, 0]} material={goldMat}>
        <cylinderGeometry args={[0.08, 0.14, 0.14, 18]} />
      </mesh>
      <mesh geometry={bailGeo} material={goldMat} position={[0, 1.66, 0]} />

      {/* Sculpted gold filigree pearls around the bezel */}
      {pearls.map((pos, i) => (
        <mesh key={i} position={pos} material={goldMat}>
          <sphereGeometry args={[0.042, 14, 14]} />
        </mesh>
      ))}

      {/* Luminous constellation of warm freckles emerging across the obsidian mirror */}
      <instancedMesh ref={frecklesRef} args={[freckleGeo, freckleMat, FRECKLE_COUNT]} />
    </group>
  );
}
