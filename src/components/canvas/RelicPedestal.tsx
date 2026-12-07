"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Smooth high-poly Obsidian & 24k Burnished-Gold Architectural Rifle Relic Pedestal
// Built with beveled ExtrudeGeometry tiers & 48-segment turned LatheGeometry brass cradle columns
export default function RelicPedestal() {
  const { lowerTierGeo, upperTierGeo, columnGeo, cradleForkGeo, obsidianMat, goldMat, brassMat } =
    useMemo(() => {
      const makeRoundedRect = (w: number, d: number, r: number) => {
        const s = new THREE.Shape();
        const hw = w / 2;
        const hd = d / 2;
        s.moveTo(-hw + r, -hd);
        s.lineTo(hw - r, -hd);
        s.quadraticCurveTo(hw, -hd, hw, -hd + r);
        s.lineTo(hw, hd - r);
        s.quadraticCurveTo(hw, hd, hw - r, hd);
        s.lineTo(-hw + r, hd);
        s.quadraticCurveTo(-hw, hd, -hw, hd - r);
        s.lineTo(-hw, -hd + r);
        s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
        return s;
      };

      const lTier = new THREE.ExtrudeGeometry(makeRoundedRect(3.6, 0.72, 0.08), {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.022,
        bevelSegments: 6,
      });
      lTier.rotateX(Math.PI / 2);

      const uTier = new THREE.ExtrudeGeometry(makeRoundedRect(3.15, 0.56, 0.07), {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 6,
      });
      uTier.rotateX(Math.PI / 2);

      // Turned 48-segment fluted classical brass cradle pedestal column
      const colProfile: THREE.Vector2[] = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.14, 0.0),
        new THREE.Vector2(0.14, 0.035),
        new THREE.Vector2(0.1, 0.065),
        new THREE.Vector2(0.052, 0.12),
        new THREE.Vector2(0.044, 0.34),
        new THREE.Vector2(0.076, 0.38),
        new THREE.Vector2(0.046, 0.42),
        new THREE.Vector2(0.0, 0.42),
      ];
      const colGeo = new THREE.LatheGeometry(colProfile, 48);

      // Smooth U-shaped velvet-lined brass cradle fork
      const forkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.22, -0.17),
        new THREE.Vector3(0, 0.06, -0.12),
        new THREE.Vector3(0, 0.0, 0),
        new THREE.Vector3(0, 0.06, 0.12),
        new THREE.Vector3(0, 0.22, 0.17),
      ]);
      const cGeo = new THREE.TubeGeometry(forkCurve, 36, 0.024, 16, false);

      const obsMat = new THREE.MeshStandardMaterial({
        color: "#151311",
        roughness: 0.24,
        metalness: 0.72,
      });

      const gMat = new THREE.MeshStandardMaterial({
        color: "#F3CE7A",
        emissive: "#6E4A10",
        emissiveIntensity: 0.16,
        roughness: 0.16,
        metalness: 0.96,
      });

      const bMat = new THREE.MeshStandardMaterial({
        color: "#BD8832",
        roughness: 0.26,
        metalness: 0.9,
      });

      return {
        lowerTierGeo: lTier,
        upperTierGeo: uTier,
        columnGeo: colGeo,
        cradleForkGeo: cGeo,
        obsidianMat: obsMat,
        goldMat: gMat,
        brassMat: bMat,
      };
    }, []);

  useEffect(() => {
    return () => {
      lowerTierGeo.dispose();
      upperTierGeo.dispose();
      columnGeo.dispose();
      cradleForkGeo.dispose();
      obsidianMat.dispose();
      goldMat.dispose();
      brassMat.dispose();
    };
  }, [lowerTierGeo, upperTierGeo, columnGeo, cradleForkGeo, obsidianMat, goldMat, brassMat]);

  return (
    <group>
      {/* Smooth beveled architectural obsidian tiers */}
      <mesh position={[0, -0.48, 0]} geometry={lowerTierGeo} material={obsidianMat} />
      <mesh position={[0, -0.35, 0]} geometry={upperTierGeo} material={obsidianMat} />

      {/* Subtle recessed brass hairline inlays */}
      <mesh position={[0, -0.47, 0]} material={goldMat}>
        <boxGeometry args={[3.56, 0.014, 0.68]} />
      </mesh>
      <mesh position={[0, -0.34, 0]} material={goldMat}>
        <boxGeometry args={[3.12, 0.014, 0.54]} />
      </mesh>

      {/* Turned brass cradle columns & curved U-forks */}
      {[-1.08, 0.92].map((cx, i) => (
        <group key={i} position={[cx, -0.34, 0]}>
          <mesh geometry={columnGeo} material={brassMat} />
          <mesh position={[0, 0.41, 0]} geometry={cradleForkGeo} material={goldMat} />
        </group>
      ))}
    </group>
  );
}
