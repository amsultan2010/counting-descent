"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const HELIX_HEIGHT = 6.3;
const HELIX_RADIUS = 0.98;
const HELIX_TURNS = 2.65;
const RUNG_COUNT = 34;

interface HelixSculptureProps {
  opacity?: number;
}

// High-craft architectural molecular-jewelry DNA Double Helix:
// Dual-tone 24k champagne gold & molten terracotta backbones, braided outer phosphate rails,
// beveled junction collars, and asymmetric purine/pyrimidine base-pair clasps.
export default function HelixSculpture({ opacity = 1 }: HelixSculptureProps) {
  const purineRef = useRef<THREE.InstancedMesh>(null);
  const pyrimidineRef = useRef<THREE.InstancedMesh>(null);
  const claspRef = useRef<THREE.InstancedMesh>(null);
  const collarRef = useRef<THREE.InstancedMesh>(null);
  const nodeRef = useRef<THREE.InstancedMesh>(null);

  const {
    strandGeoA,
    strandGeoB,
    railGeoA,
    railGeoB,
    innerRailGeoA,
    innerRailGeoB,
    purineGeo,
    pyrimidineGeo,
    claspGeo,
    collarGeo,
    nodeGeo,
    goldStrandMat,
    emberStrandMat,
    ivoryRailMat,
    purineMat,
    pyrimidineMat,
    claspMat,
    nodeMat,
  } = useMemo(() => {
    const sampleCount = 190;
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const outerA: THREE.Vector3[] = [];
    const outerB: THREE.Vector3[] = [];
    const innerA: THREE.Vector3[] = [];
    const innerB: THREE.Vector3[] = [];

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

      // Outer braided phosphate trim rail
      const rOut = HELIX_RADIUS + 0.145;
      outerA.push(new THREE.Vector3(Math.cos(theta + 0.12) * rOut, y, Math.sin(theta + 0.12) * rOut));
      outerB.push(
        new THREE.Vector3(
          Math.cos(theta + Math.PI + 0.12) * rOut,
          y,
          Math.sin(theta + Math.PI + 0.12) * rOut
        )
      );

      // Inner sculptural groove filament
      const rIn = HELIX_RADIUS - 0.12;
      innerA.push(new THREE.Vector3(Math.cos(theta - 0.12) * rIn, y, Math.sin(theta - 0.12) * rIn));
      innerB.push(
        new THREE.Vector3(
          Math.cos(theta + Math.PI - 0.12) * rIn,
          y,
          Math.sin(theta + Math.PI - 0.12) * rIn
        )
      );
    }

    const sGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 192, 0.084, 18, false);
    const sGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 192, 0.084, 18, false);
    const oGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerA), 160, 0.018, 10, false);
    const oGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerB), 160, 0.018, 10, false);
    const iGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerA), 160, 0.015, 8, false);
    const iGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerB), 160, 0.015, 8, false);

    // Asymmetric Purine (longer ivory-gold bridge) & Pyrimidine (shorter terracotta-gold bridge)
    const pGeo = new THREE.CylinderGeometry(0.022, 0.026, HELIX_RADIUS * 1.12, 12);
    pGeo.rotateZ(Math.PI / 2);
    const pyGeo = new THREE.CylinderGeometry(0.022, 0.026, HELIX_RADIUS * 0.82, 12);
    pyGeo.rotateZ(Math.PI / 2);

    // Central glowing hydrogen-bond double ring clasp
    const cGeo = new THREE.TorusGeometry(0.088, 0.019, 14, 28);
    cGeo.rotateY(Math.PI / 2);

    // Sculpted phosphate-group collar rings wrapping the backbone at every rung junction
    const colGeo = new THREE.TorusGeometry(0.108, 0.022, 12, 24);
    colGeo.rotateX(Math.PI / 2);

    // Faceted crystalline nucleotide cap
    const nGeo = new THREE.OctahedronGeometry(0.095, 2);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#6E4A0E",
      emissiveIntensity: 0.22,
      metalness: 0.95,
      roughness: 0.15,
      transparent: true,
      opacity: 1,
    });

    const eMat = new THREE.MeshStandardMaterial({
      color: "#EA6C20",
      emissive: "#A83B06",
      emissiveIntensity: 0.36,
      metalness: 0.84,
      roughness: 0.18,
      transparent: true,
      opacity: 1,
    });

    const ivMat = new THREE.MeshStandardMaterial({
      color: "#FAF4E8",
      metalness: 0.78,
      roughness: 0.2,
      transparent: true,
      opacity: 0.94,
    });

    const purMat = new THREE.MeshStandardMaterial({
      color: "#F5ECE0",
      metalness: 0.72,
      roughness: 0.22,
      transparent: true,
      opacity: 0.96,
    });

    const pyrMat = new THREE.MeshStandardMaterial({
      color: "#F0A854",
      metalness: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.96,
    });

    const clMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#9E6C18",
      emissiveIntensity: 0.38,
      metalness: 0.95,
      roughness: 0.16,
      transparent: true,
      opacity: 0.98,
    });

    const ndMat = new THREE.MeshStandardMaterial({
      color: "#FF8C3A",
      emissive: "#E85D0E",
      emissiveIntensity: 1.25,
      roughness: 0.18,
      metalness: 0.4,
      transparent: true,
      opacity: 1,
    });

    return {
      strandGeoA: sGeoA,
      strandGeoB: sGeoB,
      railGeoA: oGeoA,
      railGeoB: oGeoB,
      innerRailGeoA: iGeoA,
      innerRailGeoB: iGeoB,
      purineGeo: pGeo,
      pyrimidineGeo: pyGeo,
      claspGeo: cGeo,
      collarGeo: colGeo,
      nodeGeo: nGeo,
      goldStrandMat: gMat,
      emberStrandMat: eMat,
      ivoryRailMat: ivMat,
      purineMat: purMat,
      pyrimidineMat: pyrMat,
      claspMat: clMat,
      nodeMat: ndMat,
    };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (
      purineRef.current &&
      pyrimidineRef.current &&
      claspRef.current &&
      collarRef.current &&
      nodeRef.current
    ) {
      for (let i = 0; i < RUNG_COUNT; i++) {
        const u = (i + 0.5) / RUNG_COUNT;
        const y = (u - 0.5) * HELIX_HEIGHT;
        const theta = u * Math.PI * 2 * HELIX_TURNS;
        const flip = i % 2 === 0 ? 1 : -1;

        const dirX = Math.cos(theta);
        const dirZ = Math.sin(theta);

        // Purine half-rung (longer segment)
        dummy.position.set(dirX * (HELIX_RADIUS * 0.42) * flip, y, dirZ * (HELIX_RADIUS * 0.42) * flip);
        dummy.rotation.set(0, -theta, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        purineRef.current.setMatrixAt(i, dummy.matrix);

        // Pyrimidine half-rung (shorter segment on opposite side)
        dummy.position.set(
          -dirX * (HELIX_RADIUS * 0.54) * flip,
          y,
          -dirZ * (HELIX_RADIUS * 0.54) * flip
        );
        dummy.rotation.set(0, -theta, 0);
        dummy.updateMatrix();
        pyrimidineRef.current.setMatrixAt(i, dummy.matrix);

        // Off-center hydrogen-bond clasp where purine meets pyrimidine
        dummy.position.set(-dirX * 0.14 * flip, y, -dirZ * 0.14 * flip);
        dummy.rotation.set(0, -theta, 0);
        dummy.updateMatrix();
        claspRef.current.setMatrixAt(i, dummy.matrix);

        // Collars & crystalline nodes on Strand A and Strand B
        const ax = dirX * HELIX_RADIUS;
        const az = dirZ * HELIX_RADIUS;
        const bx = -ax;
        const bz = -az;

        dummy.position.set(ax, y, az);
        dummy.rotation.set(0.25, -theta, 0.2);
        dummy.updateMatrix();
        collarRef.current.setMatrixAt(i * 2, dummy.matrix);

        dummy.position.set(bx, y, bz);
        dummy.rotation.set(-0.25, -theta, -0.2);
        dummy.updateMatrix();
        collarRef.current.setMatrixAt(i * 2 + 1, dummy.matrix);

        dummy.position.set(ax, y, az);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        nodeRef.current.setMatrixAt(i * 2, dummy.matrix);

        dummy.position.set(bx, y, bz);
        dummy.updateMatrix();
        nodeRef.current.setMatrixAt(i * 2 + 1, dummy.matrix);
      }

      purineRef.current.instanceMatrix.needsUpdate = true;
      pyrimidineRef.current.instanceMatrix.needsUpdate = true;
      claspRef.current.instanceMatrix.needsUpdate = true;
      collarRef.current.instanceMatrix.needsUpdate = true;
      nodeRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useMemo(() => {
    goldStrandMat.opacity = opacity;
    emberStrandMat.opacity = opacity;
    ivoryRailMat.opacity = opacity * 0.94;
    purineMat.opacity = opacity * 0.96;
    pyrimidineMat.opacity = opacity * 0.96;
    claspMat.opacity = opacity * 0.98;
    nodeMat.opacity = opacity;
  }, [opacity, goldStrandMat, emberStrandMat, ivoryRailMat, purineMat, pyrimidineMat, claspMat, nodeMat]);

  useEffect(() => {
    return () => {
      strandGeoA.dispose();
      strandGeoB.dispose();
      railGeoA.dispose();
      railGeoB.dispose();
      innerRailGeoA.dispose();
      innerRailGeoB.dispose();
      purineGeo.dispose();
      pyrimidineGeo.dispose();
      claspGeo.dispose();
      collarGeo.dispose();
      nodeGeo.dispose();
      goldStrandMat.dispose();
      emberStrandMat.dispose();
      ivoryRailMat.dispose();
      purineMat.dispose();
      pyrimidineMat.dispose();
      claspMat.dispose();
      nodeMat.dispose();
    };
  }, [
    strandGeoA,
    strandGeoB,
    railGeoA,
    railGeoB,
    innerRailGeoA,
    innerRailGeoB,
    purineGeo,
    pyrimidineGeo,
    claspGeo,
    collarGeo,
    nodeGeo,
    goldStrandMat,
    emberStrandMat,
    ivoryRailMat,
    purineMat,
    pyrimidineMat,
    claspMat,
    nodeMat,
  ]);

  return (
    <group>
      <mesh geometry={strandGeoA} material={goldStrandMat} />
      <mesh geometry={strandGeoB} material={emberStrandMat} />
      <mesh geometry={railGeoA} material={ivoryRailMat} />
      <mesh geometry={railGeoB} material={ivoryRailMat} />
      <mesh geometry={innerRailGeoA} material={goldStrandMat} />
      <mesh geometry={innerRailGeoB} material={emberStrandMat} />
      <instancedMesh ref={purineRef} args={[purineGeo, purineMat, RUNG_COUNT]} />
      <instancedMesh ref={pyrimidineRef} args={[pyrimidineGeo, pyrimidineMat, RUNG_COUNT]} />
      <instancedMesh ref={claspRef} args={[claspGeo, claspMat, RUNG_COUNT]} />
      <instancedMesh ref={collarRef} args={[collarGeo, claspMat, RUNG_COUNT * 2]} />
      <instancedMesh ref={nodeRef} args={[nodeGeo, nodeMat, RUNG_COUNT * 2]} />
    </group>
  );
}
