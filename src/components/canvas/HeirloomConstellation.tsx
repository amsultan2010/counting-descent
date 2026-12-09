"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothSlotProgress } from "@/lib/scrollStore";

const LOCKET_PEARLS = 48;

function seeded(n: number): number {
  const s = Math.sin(n * 73.1 + 19.7) * 43758.5453;
  return s - Math.floor(s);
}

function createCameoPorcelainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Lush painterly sunlit amber-porcelain skin-tone radial gradient
  const grad = ctx.createRadialGradient(470, 440, 48, 512, 512, 490);
  grad.addColorStop(0, "#EFCBA0");
  grad.addColorStop(0.52, "#CE975C");
  grad.addColorStop(0.84, "#8E582B");
  grad.addColorStop(1, "#4B2A12");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Fine organic dark-umber and burnished-gold freckles emerging beneath the luminous surface
  for (let i = 0; i < 84; i++) {
    const angle = seeded(i * 3 + 1) * Math.PI * 2;
    const rad = Math.sqrt(seeded(i * 3 + 2)) * 370;
    const x = 512 + Math.cos(angle) * rad * 0.85;
    const y = 512 + Math.sin(angle) * rad * 1.05;
    const r = 7 + seeded(i * 3 + 3) * 19;

    const spot = ctx.createRadialGradient(x, y, 1, x, y, r);
    if (i % 4 === 0) {
      spot.addColorStop(0, "rgba(255, 206, 118, 0.82)");
      spot.addColorStop(1, "rgba(180, 102, 26, 0)");
    } else {
      spot.addColorStop(0, "rgba(38, 18, 8, 0.8)");
      spot.addColorStop(1, "rgba(68, 34, 14, 0)");
    }
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine inlaid double gold oval filigree border
  ctx.strokeStyle = "rgba(246, 212, 130, 0.72)";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(512, 512, 434, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(246, 212, 130, 0.36)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(512, 512, 408, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLocketSunburstTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(512, 512, 30, 512, 512, 512);
  grad.addColorStop(0, "#E7BC66");
  grad.addColorStop(0.65, "#C28C32");
  grad.addColorStop(1, "#7B5114");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Engine-turned radial sunburst rays
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(512, 512);
    ctx.lineTo(512 + Math.cos(a) * 500, 512 + Math.sin(a) * 500);
    ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 240, 192, 0.34)" : "rgba(72, 42, 10, 0.26)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Concentric scalloped guilloché rings
  for (let r = 80; r <= 440; r += 36) {
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.02; a += 0.03) {
      const wave = Math.sin(a * 24) * 5;
      const x = 512 + Math.cos(a) * (r + wave);
      const y = 512 + Math.sin(a) * (r + wave);
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = "rgba(255, 236, 178, 0.28)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Central embossed floral medallion star
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const rad = i % 2 === 0 ? 115 : 44;
    const a = (i / 16) * Math.PI * 2;
    const x = 512 + Math.cos(a) * rad;
    const y = 512 + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 232, 168, 0.45)";
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Solo Museum Hero Sculpture for Chapter V Beats 3-5 ("I'm not always proud of my skin" / "wondering why she couldn't just keep them to herself"):
// Monumental Baroque Hinged 24k Gold Keepsake Locket with 128-segment ogee bezel, 48 micro-pearls,
// engine-turned sunburst guilloché cover, suspended gold chain links, and smoothly opening lid revealing a freckled amber-porcelain cameo.
export default function HeirloomConstellation() {
  const locketGroupRef = useRef<THREE.Group>(null);
  const lidPivotRef = useRef<THREE.Group>(null);
  const rakingLightRef = useRef<THREE.PointLight>(null);
  const locketPearlsRef = useRef<THREE.InstancedMesh>(null);

  const {
    locketRimGeo,
    innerColletGeo,
    locketDomeGeo,
    cameoDiscGeo,
    innerMirrorGeo,
    bailGeo,
    chainLinkGeo,
    pearlGeo,
    goldMat,
    sunburstMat,
    cameoMat,
    mirrorBackingMat,
    textures,
  } = useMemo(() => {
    const cameoTex = createCameoPorcelainTexture();
    const sunburstTex = createLocketSunburstTexture();

    // 1. 128-segment multi-step Baroque ogee oval locket bezel
    const rimProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.56, -0.055),
      new THREE.Vector2(0.56, 0.05),
      new THREE.Vector2(0.61, 0.072),
      new THREE.Vector2(0.66, 0.058), // recessed pearl channel
      new THREE.Vector2(0.71, 0.088), // convex ogee crown
      new THREE.Vector2(0.76, 0.068),
      new THREE.Vector2(0.79, 0.0), // outer milled rim
      new THREE.Vector2(0.76, -0.06),
      new THREE.Vector2(0.68, -0.076),
      new THREE.Vector2(0.56, -0.055),
    ];
    const rGeo = new THREE.LatheGeometry(rimProfile, 128);
    rGeo.rotateX(Math.PI / 2);
    rGeo.scale(0.84, 1.12, 1.0);
    rGeo.computeVertexNormals();

    // 2. Stepped inner gold collet bezel framing the cameo portrait
    const colGeo = new THREE.TorusGeometry(0.57, 0.022, 18, 96);
    colGeo.scale(0.84, 1.12, 1.0);

    // 3. Domed engine-turned sunburst guilloché shell
    const dGeo = new THREE.SphereGeometry(0.63, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.42);
    dGeo.rotateX(Math.PI / 2);
    dGeo.scale(0.84, 1.12, 0.24);

    // 4. Inner freckled amber-porcelain cameo disc
    const cGeo = new THREE.CylinderGeometry(0.57, 0.57, 0.03, 96);
    cGeo.rotateX(Math.PI / 2);
    cGeo.scale(0.84, 1.12, 1.0);

    // 5. Recessed inner polished champagne-gold mirror disc inside the hinged lid
    const imGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.02, 72);
    imGeo.rotateX(Math.PI / 2);
    imGeo.scale(0.84, 1.12, 1.0);

    // 6. Sculpted hanging bail & delicate heirloom chain links
    const bGeo = new THREE.TorusGeometry(0.11, 0.025, 20, 48);
    const chGeo = new THREE.TorusGeometry(0.088, 0.016, 16, 40);
    chGeo.scale(0.68, 1.25, 1.0);

    // 7. 48 gilded micro-pearls encircling the lid channel
    const pGeo = new THREE.SphereGeometry(0.022, 14, 14);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F7D88A",
      emissive: "#785010",
      emissiveIntensity: 0.22,
      metalness: 0.96,
      roughness: 0.14,
    });

    const sbMat = new THREE.MeshStandardMaterial({
      map: sunburstTex,
      emissive: "#6E440C",
      emissiveIntensity: 0.22,
      metalness: 0.9,
      roughness: 0.22,
    });

    const cmMat = new THREE.MeshStandardMaterial({
      map: cameoTex,
      emissive: "#48260A",
      emissiveIntensity: 0.16,
      roughness: 0.32,
      metalness: 0.1,
    });

    const mirMat = new THREE.MeshPhysicalMaterial({
      color: "#F3D38C",
      metalness: 0.96,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    return {
      locketRimGeo: rGeo,
      innerColletGeo: colGeo,
      locketDomeGeo: dGeo,
      cameoDiscGeo: cGeo,
      innerMirrorGeo: imGeo,
      bailGeo: bGeo,
      chainLinkGeo: chGeo,
      pearlGeo: pGeo,
      goldMat: gMat,
      sunburstMat: sbMat,
      cameoMat: cmMat,
      mirrorBackingMat: mirMat,
      textures: [cameoTex, sunburstTex],
    };
  }, []);

  useEffect(() => {
    const pearls = locketPearlsRef.current;
    if (!pearls) return;
    const d = new THREE.Object3D();
    for (let i = 0; i < LOCKET_PEARLS; i++) {
      const a = (i / LOCKET_PEARLS) * Math.PI * 2;
      d.position.set(Math.cos(a) * 0.66 * 0.84, Math.sin(a) * 0.66 * 1.12, 0.078);
      d.scale.setScalar(1);
      d.updateMatrix();
      pearls.setMatrixAt(i, d.matrix);
    }
    pearls.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      locketRimGeo.dispose();
      innerColletGeo.dispose();
      locketDomeGeo.dispose();
      cameoDiscGeo.dispose();
      innerMirrorGeo.dispose();
      bailGeo.dispose();
      chainLinkGeo.dispose();
      pearlGeo.dispose();
      goldMat.dispose();
      sunburstMat.dispose();
      cameoMat.dispose();
      mirrorBackingMat.dispose();
      textures.forEach((t) => t.dispose());
    };
  }, [
    locketRimGeo,
    innerColletGeo,
    locketDomeGeo,
    cameoDiscGeo,
    innerMirrorGeo,
    bailGeo,
    chainLinkGeo,
    pearlGeo,
    goldMat,
    sunburstMat,
    cameoMat,
    mirrorBackingMat,
    textures,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const u = smoothSlotProgress["ch5-locket"];
    // Slowly swings open degree-by-degree across ~120vh of scroll from Tech 5 (u ~ 0.17) into Tech 6 (u ~ 0.52)
    const openLid = THREE.MathUtils.smoothstep(u, 0.1, 0.52);

    if (locketGroupRef.current) {
      locketGroupRef.current.position.set(0.08, -0.04 + Math.sin(t * 0.24) * 0.02, 0);
      locketGroupRef.current.rotation.set(
        0.05 + Math.sin(t * 0.18) * 0.015,
        0.34 - openLid * 0.24 + Math.sin(t * 0.15) * 0.03,
        -0.02
      );
    }

    if (lidPivotRef.current) {
      lidPivotRef.current.rotation.y = -openLid * 2.15;
    }

    if (rakingLightRef.current) {
      const sweep = Math.sin(u * Math.PI * 2 + t * 0.2);
      rakingLightRef.current.position.set(sweep * 1.15, 0.45, 1.45);
    }
  });

  return (
    <group>
      <pointLight
        ref={rakingLightRef}
        color="#FFAE52"
        intensity={3.0}
        distance={5.0}
        decay={2}
      />

      <group ref={locketGroupRef}>
        {/* Rear locket bezel + sunburst backplate + lush freckled cameo inset */}
        <mesh geometry={locketRimGeo} material={goldMat} />
        <mesh
          geometry={locketDomeGeo}
          material={sunburstMat}
          rotation={[0, Math.PI, 0]}
          position={[0, 0, -0.035]}
        />
        <mesh geometry={cameoDiscGeo} material={cameoMat} position={[0, 0, 0.012]} />
        <mesh geometry={innerColletGeo} material={goldMat} position={[0, 0, 0.024]} />

        {/* Fluted top collar, bail loop, and 3 sculpted gold chain links */}
        <mesh position={[0, 0.88, 0]} material={goldMat}>
          <cylinderGeometry args={[0.055, 0.075, 0.08, 32]} />
        </mesh>
        <mesh position={[0, 1.0, 0]} geometry={bailGeo} material={goldMat} />
        <mesh position={[0, 1.16, 0]} rotation={[0, Math.PI / 2, 0]} geometry={chainLinkGeo} material={goldMat} />
        <mesh position={[0, 1.32, 0]} geometry={chainLinkGeo} material={goldMat} />
        <mesh position={[0, 1.48, 0]} rotation={[0, Math.PI / 2, 0]} geometry={chainLinkGeo} material={goldMat} />

        {/* Hinged front locket lid swinging gracefully open along its left gold barrel hinge */}
        <group ref={lidPivotRef} position={[-0.66, 0, 0.052]}>
          <group position={[0.66, 0, 0]}>
            <mesh geometry={locketRimGeo} material={goldMat} />
            <mesh geometry={locketDomeGeo} material={sunburstMat} position={[0, 0, 0.02]} />
            <mesh geometry={innerMirrorGeo} material={mirrorBackingMat} position={[0, 0, -0.018]} />
            <instancedMesh
              ref={locketPearlsRef}
              args={[pearlGeo, goldMat, LOCKET_PEARLS]}
              frustumCulled={false}
            />
          </group>
        </group>

        {/* Precision gold hinge knuckle barrel on left edge */}
        <mesh position={[-0.67, 0, 0.026]} material={goldMat}>
          <cylinderGeometry args={[0.038, 0.038, 0.28, 24]} />
        </mesh>
        <mesh position={[-0.67, 0.15, 0.026]} material={goldMat}>
          <sphereGeometry args={[0.04, 16, 16]} />
        </mesh>
        <mesh position={[-0.67, -0.15, 0.026]} material={goldMat}>
          <sphereGeometry args={[0.04, 16, 16]} />
        </mesh>
      </group>
    </group>
  );
}
