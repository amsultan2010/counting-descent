"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 140;

function seeded(n: number): number {
  const s = Math.sin(n * 78.233 + 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Very slow, calm museum-air drift
    float rise = pos.y + uTime * aSpeed;
    pos.y = mod(rise + 5.5, 11.0) - 5.5;
    pos.x += sin(uTime * 0.14 + aPhase) * 0.22;
    pos.z += cos(uTime * 0.11 + aPhase * 1.3) * 0.15;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(-mvPosition.z, 2.0);
    float breath = 0.65 + 0.35 * sin(uTime * 0.65 + aPhase * 6.2831);
    gl_PointSize = aSize * uPixelRatio * (105.0 / dist);

    float edgeFade = smoothstep(5.5, 3.6, abs(pos.y));
    vColor = aColor;
    vAlpha = breath * edgeFade * 0.28;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float soft = exp(-d * d * 18.0);
    float alpha = soft * vAlpha;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export default function EmberField() {
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const phases = new Float32Array(PARTICLE_COUNT);
    const speeds = new Float32Array(PARTICLE_COUNT);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    const warmIvory = new THREE.Color("#F5E8CE");
    const softGold = new THREE.Color("#D4A853");
    const softEmber = new THREE.Color("#E8742C");

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (seeded(i + 1) - 0.5) * 16.0;
      positions[i * 3 + 1] = (seeded(i + 201) - 0.5) * 11.0;
      positions[i * 3 + 2] = (seeded(i + 401) - 0.5) * 8.0 - 2.0;

      sizes[i] = 0.22 + seeded(i + 601) * 0.35;
      phases[i] = seeded(i + 801) * Math.PI * 2;
      speeds[i] = 0.02 + seeded(i + 1001) * 0.045;

      const pick = seeded(i + 1201);
      const col = pick < 0.35 ? warmIvory : pick < 0.78 ? softGold : softEmber;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return <points geometry={geometry} material={material} />;
}
