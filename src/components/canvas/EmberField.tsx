"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

const PARTICLE_COUNT = 950;

function seeded(n: number): number {
  const s = Math.sin(n * 78.233 + 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aKind;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uLift;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vKind;
  varying float vDepthAlpha;

  void main() {
    vec3 pos = position;

    // Continuous upward drift with seamless wrap across [-5.5, 5.5]
    float rise = pos.y + uTime * aSpeed + uLift * (0.4 + aSpeed * 1.4);
    pos.y = mod(rise + 5.5, 11.0) - 5.5;

    // Organic curl-like lateral sway
    pos.x += sin(uTime * 0.35 + aPhase + pos.y * 0.45) * 0.32;
    pos.z += cos(uTime * 0.28 + aPhase * 1.3) * 0.22;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(-mvPosition.z, 1.2);
    float twinkle = 0.58 + 0.42 * sin(uTime * (1.8 + aSpeed * 4.0) + aPhase * 6.2831);

    // Subtle size boost for sparkle peaks
    float sizeMod = aKind > 1.5 ? 1.0 : (0.8 + 0.35 * twinkle);
    gl_PointSize = aSize * sizeMod * uPixelRatio * (185.0 / dist);

    // Gentle fade at extreme top/bottom edges so wrapping is invisible
    float edgeFade = smoothstep(5.5, 3.8, abs(pos.y));
    float nearFade = smoothstep(1.2, 2.6, dist);

    vColor = aColor;
    vTwinkle = twinkle;
    vKind = aKind;
    vDepthAlpha = edgeFade * nearFade;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vKind;
  varying float vDepthAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float alpha = 0.0;
    vec3 col = vColor;

    if (vKind < 0.5) {
      // Tier 0: Fine archival golden dust speck (crisp pinpoint + delicate aura)
      float core = exp(-d * d * 55.0);
      float aura = exp(-d * d * 12.0) * 0.35;
      alpha = (core + aura) * (0.45 + 0.55 * vTwinkle);
      col = mix(vColor, vec3(1.0, 0.98, 0.93), core * 0.85);
    } else if (vKind < 1.5) {
      // Tier 1: Optical 4-point starlight sparkle with hot white-gold center
      float core = exp(-d * d * 68.0);
      float halo = exp(-d * d * 10.0) * 0.42;
      float crossH = exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 6.5) * 0.55;
      float crossV = exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 6.5) * 0.55;
      alpha = (core + halo + (crossH + crossV) * vTwinkle) * (0.65 + 0.35 * vTwinkle);
      col = mix(vColor, vec3(1.0, 0.99, 0.96), clamp(core + (crossH + crossV) * 0.45, 0.0, 1.0));
    } else {
      // Tier 2: Soft out-of-focus cinematic bokeh ember orb
      float bokeh = smoothstep(0.5, 0.14, d);
      float rim = exp(-pow(d - 0.32, 2.0) * 45.0) * 0.18;
      alpha = (bokeh * 0.22 + rim) * (0.6 + 0.4 * vTwinkle);
    }

    alpha *= vDepthAlpha;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

export default function EmberField() {
  const liftRef = useRef(0);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const phases = new Float32Array(PARTICLE_COUNT);
    const speeds = new Float32Array(PARTICLE_COUNT);
    const kinds = new Float32Array(PARTICLE_COUNT);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    const warmWhite = new THREE.Color("#FFF6E5");
    const champagneGold = new THREE.Color("#F3CB72");
    const antiqueGold = new THREE.Color("#D4A042");
    const emberOrange = new THREE.Color("#FF7F2A");
    const deepEmber = new THREE.Color("#E85D12");

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const rKind = seeded(i + 1501);
      // 62% fine dust, 28% optical starlight sparkles, 10% soft foreground bokeh embers
      const kind = rKind < 0.62 ? 0 : rKind < 0.9 ? 1 : 2;
      kinds[i] = kind;

      positions[i * 3] = (seeded(i + 1) - 0.5) * 16.5;
      positions[i * 3 + 1] = (seeded(i + 201) - 0.5) * 11.0;
      positions[i * 3 + 2] =
        kind === 2
          ? 0.5 + seeded(i + 401) * 2.8 // foreground depth-of-field bokeh
          : (seeded(i + 401) - 0.5) * 9.5 - 1.2;

      sizes[i] =
        kind === 0
          ? 0.26 + seeded(i + 601) * 0.42
          : kind === 1
            ? 0.52 + seeded(i + 601) * 0.78
            : 1.45 + seeded(i + 601) * 1.9;

      phases[i] = seeded(i + 801) * Math.PI * 2;
      speeds[i] =
        kind === 2
          ? 0.09 + seeded(i + 1001) * 0.14
          : 0.06 + seeded(i + 1001) * 0.22;

      const cPick = seeded(i + 1201);
      const col =
        cPick < 0.22
          ? warmWhite
          : cPick < 0.52
            ? champagneGold
            : cPick < 0.72
              ? antiqueGold
              : cPick < 0.9
                ? emberOrange
                : deepEmber;

      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aKind", new THREE.BufferAttribute(kinds, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uLift: { value: 0 },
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

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const heroBurst = Math.sin(THREE.MathUtils.clamp(scrollStore.s1, 0, 1) * Math.PI) * 1.15;
    const scrollPush = THREE.MathUtils.clamp(Math.abs(scrollStore.scrollVelocity) * 0.0022, 0, 0.85);
    liftRef.current += (heroBurst + scrollPush) * dt;

    material.uniforms.uTime.value = state.clock.getElapsedTime();
    material.uniforms.uLift.value = liftRef.current;
  });

  return <points geometry={geometry} material={material} />;
}
