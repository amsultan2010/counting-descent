"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const HELIX_HEIGHT = 5.4;
const HELIX_RADIUS = 0.78;
const HELIX_TURNS = 2.5;
const RUNG_COUNT = 28;
const MOTE_COUNT = 180;

// Deterministic pseudo-random generator for stable visual constellations
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

interface HelixSculptureProps {
  opacity?: number;
}

export default function HelixSculpture({ opacity = 1 }: HelixSculptureProps) {
  const rungsRef = useRef<THREE.InstancedMesh>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const motesRef = useRef<THREE.InstancedMesh>(null);

  const {
    strandGeoA,
    strandGeoB,
    rungGeo,
    nodeGeo,
    moteGeo,
    backboneMat,
    rungMat,
    nodeMat,
    moteMat,
    moteSeeds,
  } = useMemo(() => {
    const sampleCount = 120;
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];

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
    }

    const curveA = new THREE.CatmullRomCurve3(ptsA);
    const curveB = new THREE.CatmullRomCurve3(ptsB);

    const sGeoA = new THREE.TubeGeometry(curveA, 128, 0.045, 10, false);
    const sGeoB = new THREE.TubeGeometry(curveB, 128, 0.045, 10, false);

    const rGeo = new THREE.CylinderGeometry(0.015, 0.015, HELIX_RADIUS * 2, 8);
    rGeo.rotateZ(Math.PI / 2);

    const nGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const mGeo = new THREE.SphereGeometry(0.022, 8, 8);

    const bMat = new THREE.MeshStandardMaterial({
      color: "#D4A853",
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 1,
    });

    const rgMat = new THREE.MeshStandardMaterial({
      color: "#EAE2D3",
      metalness: 0.55,
      roughness: 0.35,
      transparent: true,
      opacity: 0.85,
    });

    const ndMat = new THREE.MeshStandardMaterial({
      color: "#FF7F2A",
      emissive: "#E86A17",
      emissiveIntensity: 1.4,
      roughness: 0.3,
      metalness: 0.2,
      transparent: true,
      opacity: 1,
    });

    const mtMat = new THREE.MeshStandardMaterial({
      color: "#F0A44B",
      emissive: "#E86A17",
      emissiveIntensity: 0.85,
      roughness: 0.4,
      metalness: 0.1,
      transparent: true,
      opacity: 0.72,
    });

    const seeds = Array.from({ length: MOTE_COUNT }, (_, i) => ({
      angle: seededRandom(i + 1) * Math.PI * 2,
      radius: 0.85 + seededRandom(i + 101) * 1.35,
      yBase: (seededRandom(i + 201) - 0.5) * (HELIX_HEIGHT + 0.9),
      speed: 0.18 + seededRandom(i + 301) * 0.35,
      bobAmp: 0.06 + seededRandom(i + 401) * 0.14,
      scale: 0.45 + seededRandom(i + 501) * 1.15,
      phase: seededRandom(i + 601) * Math.PI * 2,
    }));

    return {
      strandGeoA: sGeoA,
      strandGeoB: sGeoB,
      rungGeo: rGeo,
      nodeGeo: nGeo,
      moteGeo: mGeo,
      backboneMat: bMat,
      rungMat: rgMat,
      nodeMat: ndMat,
      moteMat: mtMat,
      moteSeeds: seeds,
    };
  }, []);

  // Populate static base-pair rungs and nucleotide nodes once
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (rungsRef.current && nodesRef.current) {
      for (let i = 0; i < RUNG_COUNT; i++) {
        const u = (i + 0.5) / RUNG_COUNT;
        const y = (u - 0.5) * HELIX_HEIGHT;
        const theta = u * Math.PI * 2 * HELIX_TURNS;

        dummy.position.set(0, y, 0);
        dummy.rotation.set(0, -theta, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        rungsRef.current.setMatrixAt(i, dummy.matrix);

        // Node on strand A
        dummy.position.set(Math.cos(theta) * HELIX_RADIUS, y, Math.sin(theta) * HELIX_RADIUS);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        nodesRef.current.setMatrixAt(i * 2, dummy.matrix);

        // Node on strand B
        dummy.position.set(
          Math.cos(theta + Math.PI) * HELIX_RADIUS,
          y,
          Math.sin(theta + Math.PI) * HELIX_RADIUS
        );
        dummy.updateMatrix();
        nodesRef.current.setMatrixAt(i * 2 + 1, dummy.matrix);
      }
      rungsRef.current.instanceMatrix.needsUpdate = true;
      nodesRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  // Sync opacity smoothly
  useMemo(() => {
    backboneMat.opacity = opacity;
    rungMat.opacity = opacity * 0.85;
    nodeMat.opacity = opacity;
    moteMat.opacity = opacity * 0.72;
  }, [opacity, backboneMat, rungMat, nodeMat, moteMat]);

  useEffect(() => {
    return () => {
      strandGeoA.dispose();
      strandGeoB.dispose();
      rungGeo.dispose();
      nodeGeo.dispose();
      moteGeo.dispose();
      backboneMat.dispose();
      rungMat.dispose();
      nodeMat.dispose();
      moteMat.dispose();
    };
  }, [
    strandGeoA,
    strandGeoB,
    rungGeo,
    nodeGeo,
    moteGeo,
    backboneMat,
    rungMat,
    nodeMat,
    moteMat,
  ]);

  const tempObj = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const motes = motesRef.current;
    if (!motes || opacity <= 0.01) return;

    const t = state.clock.getElapsedTime();
    for (let i = 0; i < MOTE_COUNT; i++) {
      const m = moteSeeds[i];
      const a = m.angle + t * m.speed * 0.35;
      const r = m.radius + Math.sin(t * 0.8 + m.phase) * 0.08;
      const y = m.yBase + Math.sin(t * m.speed + m.phase) * m.bobAmp;

      tempObj.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      const pulse = m.scale * (0.85 + Math.sin(t * 1.6 + m.phase) * 0.2);
      tempObj.scale.setScalar(pulse);
      tempObj.updateMatrix();
      motes.setMatrixAt(i, tempObj.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh geometry={strandGeoA} material={backboneMat} />
      <mesh geometry={strandGeoB} material={backboneMat} />
      <instancedMesh ref={rungsRef} args={[rungGeo, rungMat, RUNG_COUNT]} />
      <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, RUNG_COUNT * 2]} />
      <instancedMesh ref={motesRef} args={[moteGeo, moteMat, MOTE_COUNT]} />
    </group>
  );
}
