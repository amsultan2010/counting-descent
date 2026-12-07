"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const HELIX_HEIGHT = 6.2;
const HELIX_RADIUS = 0.96;
const HELIX_TURNS = 2.6;
const RUNG_COUNT = 34;

interface HelixSculptureProps {
  opacity?: number;
}

export default function HelixSculpture({ opacity = 1 }: HelixSculptureProps) {
  const rungsRef = useRef<THREE.InstancedMesh>(null);
  const ringsRef = useRef<THREE.InstancedMesh>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);

  const {
    strandGeoA,
    strandGeoB,
    ribbonGeoA,
    ribbonGeoB,
    rungGeo,
    ringGeo,
    nodeGeo,
    goldStrandMat,
    emberStrandMat,
    ivoryTrimMat,
    rungMat,
    ringMat,
    nodeMat,
  } = useMemo(() => {
    const sampleCount = 180;
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const trimA: THREE.Vector3[] = [];
    const trimB: THREE.Vector3[] = [];

    for (let i = 0; i <= sampleCount; i++) {
      const u = i / sampleCount;
      const y = (u - 0.5) * HELIX_HEIGHT;
      const theta = u * Math.PI * 2 * HELIX_TURNS;

      ptsA.push(new THREE.Vector3(Math.cos(theta) * HELIX_RADIUS, y, Math.sin(theta) * HELIX_RADIUS));
      ptsB.push(
        new THREE.Vector3(
          Math.cos(theta + Math.PI) * HELIX_RADIUS,
          y,
          Math.sin(theta + Math.PI) * HELIX_RADIUS
        )
      );

      // Sleek outer architectural trim filament spiraling alongside each backbone
      const rTrim = HELIX_RADIUS + 0.13;
      trimA.push(new THREE.Vector3(Math.cos(theta + 0.14) * rTrim, y, Math.sin(theta + 0.14) * rTrim));
      trimB.push(
        new THREE.Vector3(
          Math.cos(theta + Math.PI + 0.14) * rTrim,
          y,
          Math.sin(theta + Math.PI + 0.14) * rTrim
        )
      );
    }

    const sGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 180, 0.082, 16, false);
    const sGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 180, 0.082, 16, false);
    const tGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trimA), 160, 0.018, 8, false);
    const tGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trimB), 160, 0.018, 8, false);

    const rGeo = new THREE.CylinderGeometry(0.022, 0.022, HELIX_RADIUS * 2, 12);
    rGeo.rotateZ(Math.PI / 2);

    // Sculpted central hydrogen-bond ring
    const rgGeo = new THREE.TorusGeometry(0.082, 0.018, 12, 24);
    rgGeo.rotateY(Math.PI / 2);

    // Bold faceted crystalline nucleotide sphere
    const nGeo = new THREE.SphereGeometry(0.098, 20, 20);

    // Sculptural 24k champagne-gold strand
    const gMat = new THREE.MeshStandardMaterial({
      color: "#F5D07E",
      emissive: "#6E4A0E",
      emissiveIntensity: 0.22,
      metalness: 0.94,
      roughness: 0.16,
      transparent: true,
      opacity: 1,
    });

    // Molten terracotta-orange metallic bronze strand
    const eMat = new THREE.MeshStandardMaterial({
      color: "#E86A22",
      emissive: "#A83B06",
      emissiveIntensity: 0.38,
      metalness: 0.82,
      roughness: 0.2,
      transparent: true,
      opacity: 1,
    });

    // Brushed archival ivory trim filament
    const ivMat = new THREE.MeshStandardMaterial({
      color: "#FAF4E8",
      metalness: 0.72,
      roughness: 0.22,
      transparent: true,
      opacity: 0.92,
    });

    const ruMat = new THREE.MeshStandardMaterial({
      color: "#F6EFE2",
      metalness: 0.68,
      roughness: 0.22,
      transparent: true,
      opacity: 0.95,
    });

    const riMat = new THREE.MeshStandardMaterial({
      color: "#F5D07E",
      emissive: "#8A5F16",
      emissiveIntensity: 0.3,
      metalness: 0.94,
      roughness: 0.18,
      transparent: true,
      opacity: 0.96,
    });

    const ndMat = new THREE.MeshStandardMaterial({
      color: "#FF8A38",
      emissive: "#E85D0E",
      emissiveIntensity: 1.25,
      roughness: 0.2,
      metalness: 0.35,
      transparent: true,
      opacity: 1,
    });

    return {
      strandGeoA: sGeoA,
      strandGeoB: sGeoB,
      ribbonGeoA: tGeoA,
      ribbonGeoB: tGeoB,
      rungGeo: rGeo,
      ringGeo: rgGeo,
      nodeGeo: nGeo,
      goldStrandMat: gMat,
      emberStrandMat: eMat,
      ivoryTrimMat: ivMat,
      rungMat: ruMat,
      ringMat: riMat,
      nodeMat: ndMat,
    };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (rungsRef.current && ringsRef.current && nodesRef.current) {
      for (let i = 0; i < RUNG_COUNT; i++) {
        const u = (i + 0.5) / RUNG_COUNT;
        const y = (u - 0.5) * HELIX_HEIGHT;
        const theta = u * Math.PI * 2 * HELIX_TURNS;

        dummy.position.set(0, y, 0);
        dummy.rotation.set(0, -theta, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        rungsRef.current.setMatrixAt(i, dummy.matrix);
        ringsRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(Math.cos(theta) * HELIX_RADIUS, y, Math.sin(theta) * HELIX_RADIUS);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        nodesRef.current.setMatrixAt(i * 2, dummy.matrix);

        dummy.position.set(
          Math.cos(theta + Math.PI) * HELIX_RADIUS,
          y,
          Math.sin(theta + Math.PI) * HELIX_RADIUS
        );
        dummy.updateMatrix();
        nodesRef.current.setMatrixAt(i * 2 + 1, dummy.matrix);
      }
      rungsRef.current.instanceMatrix.needsUpdate = true;
      ringsRef.current.instanceMatrix.needsUpdate = true;
      nodesRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useMemo(() => {
    goldStrandMat.opacity = opacity;
    emberStrandMat.opacity = opacity;
    ivoryTrimMat.opacity = opacity * 0.92;
    rungMat.opacity = opacity * 0.95;
    ringMat.opacity = opacity * 0.96;
    nodeMat.opacity = opacity;
  }, [opacity, goldStrandMat, emberStrandMat, ivoryTrimMat, rungMat, ringMat, nodeMat]);

  useEffect(() => {
    return () => {
      strandGeoA.dispose();
      strandGeoB.dispose();
      ribbonGeoA.dispose();
      ribbonGeoB.dispose();
      rungGeo.dispose();
      ringGeo.dispose();
      nodeGeo.dispose();
      goldStrandMat.dispose();
      emberStrandMat.dispose();
      ivoryTrimMat.dispose();
      rungMat.dispose();
      ringMat.dispose();
      nodeMat.dispose();
    };
  }, [
    strandGeoA,
    strandGeoB,
    ribbonGeoA,
    ribbonGeoB,
    rungGeo,
    ringGeo,
    nodeGeo,
    goldStrandMat,
    emberStrandMat,
    ivoryTrimMat,
    rungMat,
    ringMat,
    nodeMat,
  ]);

  return (
    <group>
      <mesh geometry={strandGeoA} material={goldStrandMat} />
      <mesh geometry={strandGeoB} material={emberStrandMat} />
      <mesh geometry={ribbonGeoA} material={ivoryTrimMat} />
      <mesh geometry={ribbonGeoB} material={ivoryTrimMat} />
      <instancedMesh ref={rungsRef} args={[rungGeo, rungMat, RUNG_COUNT]} />
      <instancedMesh ref={ringsRef} args={[ringGeo, ringMat, RUNG_COUNT]} />
      <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, RUNG_COUNT * 2]} />
    </group>
  );
}
