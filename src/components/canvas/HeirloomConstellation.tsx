"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothScroll } from "@/lib/scrollStore";

const DROPLET_COUNT = 56;
const LOCKET_PEARLS = 32;

function seeded(n: number): number {
  const s = Math.sin(n * 73.1 + 19.7) * 43758.5453;
  return s - Math.floor(s);
}

function createCameoPorcelainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Warm sunlit amber-porcelain skin-tone radial gradient
  const grad = ctx.createRadialGradient(240, 220, 28, 256, 256, 240);
  grad.addColorStop(0, "#E7C18E");
  grad.addColorStop(0.58, "#C79259");
  grad.addColorStop(1, "#7B4B24");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Scattered organic dark-umber and burnished-gold freckles emerging beneath the surface
  for (let i = 0; i < 64; i++) {
    const angle = seeded(i * 3 + 1) * Math.PI * 2;
    const rad = Math.sqrt(seeded(i * 3 + 2)) * 185;
    const x = 256 + Math.cos(angle) * rad * 0.85;
    const y = 256 + Math.sin(angle) * rad * 1.05;
    const r = 4 + seeded(i * 3 + 3) * 10;

    const spot = ctx.createRadialGradient(x, y, 0.5, x, y, r);
    if (i % 4 === 0) {
      spot.addColorStop(0, "rgba(255, 198, 108, 0.82)");
      spot.addColorStop(1, "rgba(180, 102, 26, 0)");
    } else {
      spot.addColorStop(0, "rgba(42, 21, 9, 0.78)");
      spot.addColorStop(1, "rgba(68, 34, 14, 0)");
    }
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine inlaid gold oval filigree frame
  ctx.strokeStyle = "rgba(246, 212, 130, 0.65)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(256, 256, 216, 216, 0, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLocketSunburstTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#C69036";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250);
    ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 236, 178, 0.35)" : "rgba(88, 52, 12, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface DropletSeed {
  angle: number;
  radius: number;
  y: number;
  zBias: number;
  scale: number;
  speed: number;
  phase: number;
}

// High-craft Chapter V companion sculpture:
// 1. Hinged 24k Gold Filigree Keepsake Locket opening on scroll to reveal a freckled amber-porcelain cameo ("heirloom of her cheeks")
// 2. Floating 3D constellation of 56 amber-gold & obsidian freckle cabochons catching a raking golden beam
export default function HeirloomConstellation() {
  const locketGroupRef = useRef<THREE.Group>(null);
  const lidPivotRef = useRef<THREE.Group>(null);
  const rakingLightRef = useRef<THREE.PointLight>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);
  const colletsRef = useRef<THREE.InstancedMesh>(null);
  const locketPearlsRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds: DropletSeed[] = useMemo(
    () =>
      Array.from({ length: DROPLET_COUNT }, (_, i) => ({
        angle: (i / DROPLET_COUNT) * Math.PI * 2 + (seeded(i * 5 + 1) - 0.5) * 0.3,
        radius: 1.05 + seeded(i * 5 + 2) * 0.72,
        y: (seeded(i * 5 + 3) - 0.5) * 2.35,
        zBias: (seeded(i * 5 + 4) - 0.35) * 0.75,
        scale: 0.45 + seeded(i * 5 + 5) * 0.95,
        speed: 0.12 + seeded(i * 7 + 2) * 0.14,
        phase: seeded(i * 7 + 3) * Math.PI * 2,
      })),
    []
  );

  const {
    locketRimGeo,
    locketDomeGeo,
    cameoDiscGeo,
    bailGeo,
    pearlGeo,
    dropletGeo,
    colletGeo,
    goldMat,
    sunburstMat,
    cameoMat,
    amberGlassMat,
    colletMat,
    textures,
  } = useMemo(() => {
    const cameoTex = createCameoPorcelainTexture();
    const sunburstTex = createLocketSunburstTexture();

    // 1. 96-segment stepped oval gold locket case bezel
    const rimProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.32, -0.025),
      new THREE.Vector2(0.32, 0.03),
      new THREE.Vector2(0.36, 0.044),
      new THREE.Vector2(0.4, 0.032),
      new THREE.Vector2(0.415, 0.0),
      new THREE.Vector2(0.395, -0.032),
      new THREE.Vector2(0.32, -0.025),
    ];
    const rGeo = new THREE.LatheGeometry(rimProfile, 96);
    rGeo.rotateX(Math.PI / 2);
    rGeo.scale(0.84, 1.12, 1.0);
    rGeo.computeVertexNormals();

    // 2. Domed guilloché gold lid / backplate shell
    const dGeo = new THREE.SphereGeometry(0.36, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42);
    dGeo.rotateX(Math.PI / 2);
    dGeo.scale(0.84, 1.12, 0.24);

    // 3. Inner cameo porcelain portrait disc
    const cGeo = new THREE.CylinderGeometry(0.325, 0.325, 0.018, 64);
    cGeo.rotateX(Math.PI / 2);
    cGeo.scale(0.84, 1.12, 1.0);

    // 4. Fluted hanging bail loop
    const bGeo = new THREE.TorusGeometry(0.068, 0.015, 16, 40);

    // 5. Micro pearl bead
    const pGeo = new THREE.SphereGeometry(0.013, 12, 12);

    // 6. Smooth amber-gold cabochon freckle droplet & tiny gold bezel collet
    const drGeo = new THREE.SphereGeometry(0.038, 18, 18);
    drGeo.scale(1.0, 1.0, 0.56);
    const colGeo = new THREE.TorusGeometry(0.041, 0.0085, 10, 24);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#6E4A0E",
      emissiveIntensity: 0.18,
      metalness: 0.96,
      roughness: 0.16,
    });

    const sbMat = new THREE.MeshStandardMaterial({
      map: sunburstTex,
      metalness: 0.9,
      roughness: 0.24,
    });

    const cmMat = new THREE.MeshStandardMaterial({
      map: cameoTex,
      roughness: 0.34,
      metalness: 0.12,
    });

    const ambMat = new THREE.MeshPhysicalMaterial({
      color: "#D97524",
      emissive: "#5A2404",
      emissiveIntensity: 0.28,
      metalness: 0.24,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    const clMat = new THREE.MeshStandardMaterial({
      color: "#F3CE7A",
      metalness: 0.95,
      roughness: 0.18,
    });

    return {
      locketRimGeo: rGeo,
      locketDomeGeo: dGeo,
      cameoDiscGeo: cGeo,
      bailGeo: bGeo,
      pearlGeo: pGeo,
      dropletGeo: drGeo,
      colletGeo: colGeo,
      goldMat: gMat,
      sunburstMat: sbMat,
      cameoMat: cmMat,
      amberGlassMat: ambMat,
      colletMat: clMat,
      textures: [cameoTex, sunburstTex],
    };
  }, []);

  useEffect(() => {
    const pearls = locketPearlsRef.current;
    if (!pearls) return;
    const d = new THREE.Object3D();
    for (let i = 0; i < LOCKET_PEARLS; i++) {
      const a = (i / LOCKET_PEARLS) * Math.PI * 2;
      d.position.set(Math.cos(a) * 0.36 * 0.84, Math.sin(a) * 0.36 * 1.12, 0.042);
      d.scale.setScalar(1);
      d.updateMatrix();
      pearls.setMatrixAt(i, d.matrix);
    }
    pearls.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      locketRimGeo.dispose();
      locketDomeGeo.dispose();
      cameoDiscGeo.dispose();
      bailGeo.dispose();
      pearlGeo.dispose();
      dropletGeo.dispose();
      colletGeo.dispose();
      goldMat.dispose();
      sunburstMat.dispose();
      cameoMat.dispose();
      amberGlassMat.dispose();
      colletMat.dispose();
      textures.forEach((t) => t.dispose());
    };
  }, [
    locketRimGeo,
    locketDomeGeo,
    cameoDiscGeo,
    bailGeo,
    pearlGeo,
    dropletGeo,
    colletGeo,
    goldMat,
    sunburstMat,
    cameoMat,
    amberGlassMat,
    colletMat,
    textures,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s5 = smoothScroll.s5;

    // Locket gently opens across Techniques 4 -> 5 -> 6 revealing the freckled amber-porcelain cameo
    const openLid = THREE.MathUtils.smoothstep(s5, 0.22, 0.62) * (1 - THREE.MathUtils.smoothstep(s5, 0.84, 0.98));

    if (locketGroupRef.current) {
      locketGroupRef.current.position.set(
        0.95,
        -0.55 + Math.sin(t * 0.62) * 0.06,
        0.42
      );
      locketGroupRef.current.rotation.set(
        0.08 + Math.sin(t * 0.4) * 0.04,
        -0.36 + s5 * 0.45,
        -0.06
      );
    }

    if (lidPivotRef.current) {
      lidPivotRef.current.rotation.y = -openLid * 1.95;
    }

    // Raking golden light beam sweeps slowly across the mirror surface
    if (rakingLightRef.current) {
      const sweep = Math.sin(t * 0.55 + s5 * Math.PI * 2);
      rakingLightRef.current.position.set(sweep * 1.35, 0.35 + Math.cos(t * 0.4) * 0.45, 0.95);
    }

    const drMesh = dropletsRef.current;
    const colMesh = colletsRef.current;
    if (drMesh && colMesh) {
      for (let i = 0; i < DROPLET_COUNT; i++) {
        const s = seeds[i];
        const a = s.angle + t * s.speed + s5 * 1.1;
        const r = s.radius + Math.sin(t * 0.5 + s.phase) * 0.06;
        const x = Math.cos(a) * r * 0.82;
        const y = s.y + Math.sin(t * 0.6 + s.phase) * 0.07;
        const z = Math.sin(a) * r * 0.42 + s.zBias;

        dummy.position.set(x, y, z);
        dummy.rotation.set(0.1, a * 0.35, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        drMesh.setMatrixAt(i, dummy.matrix);
        colMesh.setMatrixAt(i, dummy.matrix);
      }
      drMesh.instanceMatrix.needsUpdate = true;
      colMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Dynamic raking golden light grazing the mirror glass & cabochon droplets */}
      <pointLight
        ref={rakingLightRef}
        color="#FF9D42"
        intensity={3.2}
        distance={4.5}
        decay={2}
      />

      {/* Floating 3D constellation of 56 amber-gold freckle cabochons in 24k collet bezels */}
      <instancedMesh
        ref={dropletsRef}
        args={[dropletGeo, amberGlassMat, DROPLET_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={colletsRef}
        args={[colletGeo, colletMat, DROPLET_COUNT]}
        frustumCulled={false}
      />

      {/* Hinged 24k Gold Filigree Keepsake Locket ("heirloom of her cheeks") */}
      <group ref={locketGroupRef}>
        {/* Rear locket case + inner freckled porcelain cameo */}
        <mesh geometry={locketRimGeo} material={goldMat} />
        <mesh
          geometry={locketDomeGeo}
          material={sunburstMat}
          rotation={[0, Math.PI, 0]}
          position={[0, 0, -0.02]}
        />
        <mesh geometry={cameoDiscGeo} material={cameoMat} position={[0, 0, 0.008]} />

        {/* Ornate top hanging bail loop & fluted collar */}
        <mesh position={[0, 0.52, 0]} geometry={bailGeo} material={goldMat} />
        <mesh position={[0, 0.45, 0]} material={goldMat}>
          <cylinderGeometry args={[0.032, 0.044, 0.045, 24]} />
        </mesh>

        {/* Hinged front locket lid pivoting smoothly along its left gold barrel hinge */}
        <group ref={lidPivotRef} position={[-0.35, 0, 0.03]}>
          <group position={[0.35, 0, 0]}>
            <mesh geometry={locketRimGeo} material={goldMat} />
            <mesh geometry={locketDomeGeo} material={sunburstMat} position={[0, 0, 0.012]} />
            <instancedMesh
              ref={locketPearlsRef}
              args={[pearlGeo, goldMat, LOCKET_PEARLS]}
              frustumCulled={false}
            />
          </group>
        </group>

        {/* Left gold hinge knuckle pin */}
        <mesh position={[-0.355, 0, 0.015]} material={goldMat}>
          <cylinderGeometry args={[0.022, 0.022, 0.14, 18]} />
        </mesh>
      </group>
    </group>
  );
}
