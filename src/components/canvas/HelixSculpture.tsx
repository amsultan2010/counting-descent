"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const HELIX_HEIGHT = 5.6;
const HELIX_RADIUS = 0.82;
const HELIX_TURNS = 2.6;
const RUNG_COUNT = 32;
const MOTE_COUNT = 240;

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const freckleVertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float angle = uTime * 0.24 + aPhase;
    float c = cos(angle * 0.3);
    float s = sin(angle * 0.3);
    pos.x += sin(uTime * 0.75 + aPhase) * 0.14;
    pos.y += cos(uTime * 0.55 + aPhase * 1.3) * 0.16;
    pos.xz = mat2(c, -s, s, c) * pos.xz;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + aPhase * 5.0);
    gl_PointSize = aScale * uPixelRatio * (145.0 / max(-mvPosition.z, 1.0)) * twinkle;

    vColor = aColor;
    vAlpha = twinkle;
  }
`;

const freckleFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Bright pinpoint star core + soft warm halo
    float core = exp(-d * d * 42.0);
    float halo = exp(-d * d * 8.5) * 0.55;
    float alpha = (core + halo) * vAlpha * uOpacity;

    vec3 col = mix(vColor, vec3(1.0, 0.97, 0.92), core * 0.75);
    gl_FragColor = vec4(col, alpha);
  }
`;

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
    rungGeo,
    ringGeo,
    nodeGeo,
    goldStrandMat,
    emberStrandMat,
    rungMat,
    ringMat,
    nodeMat,
    freckleGeo,
    freckleMat,
  } = useMemo(() => {
    const sampleCount = 150;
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

    const sGeoA = new THREE.TubeGeometry(curveA, 160, 0.056, 14, false);
    const sGeoB = new THREE.TubeGeometry(curveB, 160, 0.056, 14, false);

    const rGeo = new THREE.CylinderGeometry(0.017, 0.017, HELIX_RADIUS * 2, 10);
    rGeo.rotateZ(Math.PI / 2);

    // Central hydrogen-bond ring on each rung
    const rgGeo = new THREE.TorusGeometry(0.058, 0.013, 10, 20);
    rgGeo.rotateY(Math.PI / 2);

    const nGeo = new THREE.SphereGeometry(0.068, 16, 16);

    // Dual-tone strands: liquid ivory-gold + molten ember-orange bronze
    const gMat = new THREE.MeshStandardMaterial({
      color: "#F3CE7A",
      emissive: "#8A5E14",
      emissiveIntensity: 0.25,
      metalness: 0.92,
      roughness: 0.18,
      transparent: true,
      opacity: 1,
    });

    const eMat = new THREE.MeshStandardMaterial({
      color: "#F27424",
      emissive: "#C84B08",
      emissiveIntensity: 0.45,
      metalness: 0.78,
      roughness: 0.22,
      transparent: true,
      opacity: 1,
    });

    const ruMat = new THREE.MeshStandardMaterial({
      color: "#FAF5EB",
      metalness: 0.65,
      roughness: 0.24,
      transparent: true,
      opacity: 0.9,
    });

    const riMat = new THREE.MeshStandardMaterial({
      color: "#F3CE7A",
      emissive: "#A6761E",
      emissiveIntensity: 0.35,
      metalness: 0.92,
      roughness: 0.2,
      transparent: true,
      opacity: 0.95,
    });

    const ndMat = new THREE.MeshStandardMaterial({
      color: "#FF8C3A",
      emissive: "#FF6A14",
      emissiveIntensity: 1.65,
      roughness: 0.22,
      metalness: 0.25,
      transparent: true,
      opacity: 1,
    });

    // High-quality GLSL freckle-light bokeh points around the helix
    const positions = new Float32Array(MOTE_COUNT * 3);
    const scales = new Float32Array(MOTE_COUNT);
    const phases = new Float32Array(MOTE_COUNT);
    const colors = new Float32Array(MOTE_COUNT * 3);

    const cGold = new THREE.Color("#F5CB70");
    const cOrange = new THREE.Color("#FF822E");
    const cWhite = new THREE.Color("#FFF4DE");

    for (let i = 0; i < MOTE_COUNT; i++) {
      const a = seededRandom(i + 1) * Math.PI * 2;
      const r = 0.92 + seededRandom(i + 101) * 1.45;
      const y = (seededRandom(i + 201) - 0.5) * (HELIX_HEIGHT + 1.2);
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(a) * r;
      scales[i] = 0.65 + seededRandom(i + 301) * 1.65;
      phases[i] = seededRandom(i + 401) * Math.PI * 2;

      const pick = seededRandom(i + 501);
      const col = pick < 0.45 ? cGold : pick < 0.82 ? cOrange : cWhite;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    fGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    fGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    fGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const fMat = new THREE.ShaderMaterial({
      vertexShader: freckleVertexShader,
      fragmentShader: freckleFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.9 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      strandGeoA: sGeoA,
      strandGeoB: sGeoB,
      rungGeo: rGeo,
      ringGeo: rgGeo,
      nodeGeo: nGeo,
      goldStrandMat: gMat,
      emberStrandMat: eMat,
      rungMat: ruMat,
      ringMat: riMat,
      nodeMat: ndMat,
      freckleGeo: fGeo,
      freckleMat: fMat,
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
      ringsRef.current.instanceMatrix.needsUpdate = true;
      nodesRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useMemo(() => {
    goldStrandMat.opacity = opacity;
    emberStrandMat.opacity = opacity;
    rungMat.opacity = opacity * 0.9;
    ringMat.opacity = opacity * 0.95;
    nodeMat.opacity = opacity;
    freckleMat.uniforms.uOpacity.value = opacity * 0.9;
  }, [opacity, goldStrandMat, emberStrandMat, rungMat, ringMat, nodeMat, freckleMat]);

  useEffect(() => {
    return () => {
      strandGeoA.dispose();
      strandGeoB.dispose();
      rungGeo.dispose();
      ringGeo.dispose();
      nodeGeo.dispose();
      goldStrandMat.dispose();
      emberStrandMat.dispose();
      rungMat.dispose();
      ringMat.dispose();
      nodeMat.dispose();
      freckleGeo.dispose();
      freckleMat.dispose();
    };
  }, [
    strandGeoA,
    strandGeoB,
    rungGeo,
    ringGeo,
    nodeGeo,
    goldStrandMat,
    emberStrandMat,
    rungMat,
    ringMat,
    nodeMat,
    freckleGeo,
    freckleMat,
  ]);

  useFrame((state) => {
    freckleMat.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return (
    <group>
      <mesh geometry={strandGeoA} material={goldStrandMat} />
      <mesh geometry={strandGeoB} material={emberStrandMat} />
      <instancedMesh ref={rungsRef} args={[rungGeo, rungMat, RUNG_COUNT]} />
      <instancedMesh ref={ringsRef} args={[ringGeo, ringMat, RUNG_COUNT]} />
      <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, RUNG_COUNT * 2]} />
      <points geometry={freckleGeo} material={freckleMat} />
    </group>
  );
}
