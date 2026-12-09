"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothSlotProgress } from "@/lib/scrollStore";

const RIVET_COUNT = 36;

function seeded(n: number): number {
  const s = Math.sin(n * 113.7 + 29.3) * 43758.5453;
  return s - Math.floor(s);
}

function createAstrolabeScaleTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#C48E34";
  ctx.fillRect(0, 0, 1024, 128);

  ctx.fillStyle = "rgba(42, 24, 8, 0.35)";
  ctx.fillRect(0, 0, 1024, 14);
  ctx.fillRect(0, 114, 1024, 14);

  for (let i = 0; i < 120; i++) {
    const x = (i / 120) * 1024;
    const major = i % 10 === 0;
    const mid = i % 5 === 0;
    const h = major ? 44 : mid ? 28 : 16;
    ctx.fillStyle = major ? "#FFF2CE" : "rgba(28, 16, 4, 0.72)";
    ctx.fillRect(x, 14, major ? 3 : 1.5, h);
    ctx.fillRect(x, 114 - h * 0.6, major ? 2.5 : 1.2, h * 0.6);
  }

  const labels = ["N", "30", "60", "E", "120", "150", "S", "210", "240", "W", "300", "330"];
  ctx.fillStyle = "#FFF2CE";
  ctx.font = '500 30px "Playfair Display", Georgia, serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  labels.forEach((lbl, idx) => {
    ctx.fillText(lbl, (idx / labels.length) * 1024 + 42, 68);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Procedural antique cartographic obsidian-and-gold-leaf globe ("A colony of inconsistent color")
function createColonialGlobeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#140F0B";
  ctx.fillRect(0, 0, 1024, 512);

  // Irregular burnished-gold & terracotta-amber colonial landmass patches ("inconsistent color")
  for (let i = 0; i < 42; i++) {
    const cx = seeded(i * 4 + 1) * 1024;
    const cy = 64 + seeded(i * 4 + 2) * 384;
    const rx = 28 + seeded(i * 4 + 3) * 84;
    const ry = 18 + seeded(i * 4 + 4) * 52;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
    if (i % 3 === 0) {
      grad.addColorStop(0, "rgba(246, 206, 114, 0.72)");
      grad.addColorStop(0.65, "rgba(186, 118, 36, 0.42)");
      grad.addColorStop(1, "rgba(186, 118, 36, 0)");
    } else {
      grad.addColorStop(0, "rgba(218, 106, 36, 0.58)");
      grad.addColorStop(0.7, "rgba(112, 48, 14, 0.3)");
      grad.addColorStop(1, "rgba(112, 48, 14, 0)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, seeded(i * 7) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine antique latitude & longitude graticule lines
  ctx.strokeStyle = "rgba(246, 212, 130, 0.36)";
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Bold gold equatorial line & rhumb-line diagonals
  ctx.strokeStyle = "rgba(255, 162, 72, 0.72)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(1024, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Solo Museum Hero Sculpture for Chapter VII Beats 1-2 ("A colony of inconsistent color" / "The remnants of colonialism"):
// Museum-grade Antique Brass Armillary Sphere & Colonial Astrolabe cradling an engraved obsidian-and-gold celestial globe.
export default function ColonialAstrolabe() {
  const outerMeridianRef = useRef<THREE.Group>(null);
  const eclipticRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Group>(null);
  const globeRef = useRef<THREE.Mesh>(null);
  const alidadeRef = useRef<THREE.Group>(null);
  const rivetsRef = useRef<THREE.InstancedMesh>(null);

  const {
    outerBandGeo,
    outerTrimGeo,
    eclipticBandGeo,
    innerRingGeo,
    alidadeBarGeo,
    vaneGeo,
    throneGeo,
    globeGeo,
    axisGeo,
    rivetGeo,
    scaleBrassMat,
    goldMat,
    antiqueBronzeMat,
    globeMat,
    textures,
  } = useMemo(() => {
    const sTex = createAstrolabeScaleTexture();
    const gTex = createColonialGlobeTexture();

    const oBand = new THREE.CylinderGeometry(1.72, 1.72, 0.18, 128, 1, true);
    const oTrim = new THREE.TorusGeometry(1.72, 0.025, 18, 128);
    const ecBand = new THREE.CylinderGeometry(1.48, 1.48, 0.24, 128, 1, true);
    const inRing = new THREE.TorusGeometry(1.26, 0.026, 18, 128);

    const alShape = new THREE.Shape();
    alShape.moveTo(-1.24, -0.028);
    alShape.lineTo(-0.22, -0.056);
    alShape.lineTo(0.22, -0.056);
    alShape.lineTo(1.24, -0.028);
    alShape.lineTo(1.34, 0);
    alShape.lineTo(1.24, 0.028);
    alShape.lineTo(0.22, 0.056);
    alShape.lineTo(-0.22, 0.056);
    alShape.lineTo(-1.24, 0.028);
    alShape.lineTo(-1.34, 0);
    alShape.closePath();
    const alGeo = new THREE.ExtrudeGeometry(alShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.009,
      bevelSegments: 4,
    });
    alGeo.translate(0, 0, -0.013);

    const vGeo = new THREE.BoxGeometry(0.036, 0.2, 0.095);

    const throneProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.15, 0.0),
      new THREE.Vector2(0.115, 0.06),
      new THREE.Vector2(0.058, 0.12),
      new THREE.Vector2(0.095, 0.18),
      new THREE.Vector2(0.05, 0.24),
      new THREE.Vector2(0.0, 0.26),
    ];
    const thGeo = new THREE.LatheGeometry(throneProfile, 56);

    // Sculpted central colonial globe + brass polar axis spindle
    const glbGeo = new THREE.SphereGeometry(0.76, 64, 48);
    const axGeo = new THREE.CylinderGeometry(0.022, 0.022, 3.44, 24);
    const rvGeo = new THREE.SphereGeometry(0.02, 12, 12);

    const scMat = new THREE.MeshStandardMaterial({
      map: sTex,
      emissive: "#6E460E",
      emissiveIntensity: 0.22,
      metalness: 0.9,
      roughness: 0.22,
      side: THREE.DoubleSide,
    });

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F8DA8C",
      emissive: "#7A5210",
      emissiveIntensity: 0.24,
      metalness: 0.96,
      roughness: 0.14,
    });

    const bzMat = new THREE.MeshStandardMaterial({
      color: "#B47D26",
      emissive: "#523206",
      emissiveIntensity: 0.16,
      metalness: 0.9,
      roughness: 0.26,
    });

    const glbMat = new THREE.MeshPhysicalMaterial({
      map: gTex,
      emissive: "#361C06",
      emissiveIntensity: 0.22,
      metalness: 0.42,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });

    return {
      outerBandGeo: oBand,
      outerTrimGeo: oTrim,
      eclipticBandGeo: ecBand,
      innerRingGeo: inRing,
      alidadeBarGeo: alGeo,
      vaneGeo: vGeo,
      throneGeo: thGeo,
      globeGeo: glbGeo,
      axisGeo: axGeo,
      rivetGeo: rvGeo,
      scaleBrassMat: scMat,
      goldMat: gMat,
      antiqueBronzeMat: bzMat,
      globeMat: glbMat,
      textures: [sTex, gTex],
    };
  }, []);

  useEffect(() => {
    const rv = rivetsRef.current;
    if (!rv) return;
    const d = new THREE.Object3D();
    for (let i = 0; i < RIVET_COUNT; i++) {
      const a = (i / RIVET_COUNT) * Math.PI * 2;
      d.position.set(Math.cos(a) * 1.49, 0, Math.sin(a) * 1.49);
      d.scale.setScalar(1);
      d.updateMatrix();
      rv.setMatrixAt(i, d.matrix);
    }
    rv.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      outerBandGeo.dispose();
      outerTrimGeo.dispose();
      eclipticBandGeo.dispose();
      innerRingGeo.dispose();
      alidadeBarGeo.dispose();
      vaneGeo.dispose();
      throneGeo.dispose();
      globeGeo.dispose();
      axisGeo.dispose();
      rivetGeo.dispose();
      scaleBrassMat.dispose();
      goldMat.dispose();
      antiqueBronzeMat.dispose();
      globeMat.dispose();
      textures.forEach((t) => t.dispose());
    };
  }, [
    outerBandGeo,
    outerTrimGeo,
    eclipticBandGeo,
    innerRingGeo,
    alidadeBarGeo,
    vaneGeo,
    throneGeo,
    globeGeo,
    axisGeo,
    rivetGeo,
    scaleBrassMat,
    goldMat,
    antiqueBronzeMat,
    globeMat,
    textures,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const u = smoothSlotProgress["ch7-astrolabe"];

    if (outerMeridianRef.current) {
      outerMeridianRef.current.rotation.set(0.2, 0.2 + u * 0.9 + t * 0.022, 0.14);
    }
    if (eclipticRef.current) {
      eclipticRef.current.rotation.set(0.42, -u * 1.25 - t * 0.028, 0.36);
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.set(0.18 + u * 0.65, u * 1.55 + t * 0.032, -0.26);
    }
    if (globeRef.current) {
      globeRef.current.rotation.y = u * 1.85 + t * 0.04;
      globeRef.current.rotation.x = 0.22;
    }
    if (alidadeRef.current) {
      alidadeRef.current.rotation.z = 0.25 + u * Math.PI * 0.95;
    }
  });

  return (
    <group>
      <pointLight position={[1.1, 1.0, 2.2]} color="#FFAE52" intensity={3.2} distance={6.5} />

      {/* Central engraved obsidian-and-gold colonial globe */}
      <mesh ref={globeRef} geometry={globeGeo} material={globeMat} />
      <mesh geometry={axisGeo} material={goldMat} rotation={[0.2, 0, 0.14]} />

      {/* Outer Graduated Meridian Ring + Baroque Suspension Throne */}
      <group ref={outerMeridianRef}>
        <mesh geometry={outerBandGeo} material={scaleBrassMat} rotation={[Math.PI / 2, 0, 0]} />
        <mesh position={[0, 0, 0.09]} geometry={outerTrimGeo} material={goldMat} />
        <mesh position={[0, 0, -0.09]} geometry={outerTrimGeo} material={goldMat} />

        {/* North pole suspension throne + hanging ring */}
        <mesh position={[0, 1.72, 0]} geometry={throneGeo} material={goldMat} />
        <mesh position={[0, 2.06, 0]} material={goldMat}>
          <torusGeometry args={[0.13, 0.024, 18, 48]} />
        </mesh>
        {/* South pole turned finial */}
        <mesh position={[0, -1.72, 0]} rotation={[Math.PI, 0, 0]} geometry={throneGeo} material={goldMat} />

        {/* Equatorial cardinal compass fin pins */}
        <mesh position={[1.76, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={goldMat}>
          <coneGeometry args={[0.048, 0.15, 18]} />
        </mesh>
        <mesh position={[-1.76, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={goldMat}>
          <coneGeometry args={[0.048, 0.15, 18]} />
        </mesh>
      </group>

      {/* Tilted Ecliptic Colonial Band with 36 raised gold rivets */}
      <group ref={eclipticRef}>
        <mesh geometry={eclipticBandGeo} material={scaleBrassMat} />
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={antiqueBronzeMat}>
          <torusGeometry args={[1.48, 0.02, 14, 112]} />
        </mesh>
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={antiqueBronzeMat}>
          <torusGeometry args={[1.48, 0.02, 14, 112]} />
        </mesh>
        <instancedMesh
          ref={rivetsRef}
          args={[rivetGeo, goldMat, RIVET_COUNT]}
          frustumCulled={false}
        />
      </group>

      {/* Inner Equinoctial Ring & Rotating Precision Sighting Alidade */}
      <group ref={innerRingRef}>
        <mesh geometry={innerRingGeo} material={goldMat} />
        <group ref={alidadeRef}>
          <mesh geometry={alidadeBarGeo} material={goldMat} />
          <mesh position={[-0.92, 0.11, 0]} geometry={vaneGeo} material={antiqueBronzeMat} />
          <mesh position={[0.92, 0.11, 0]} geometry={vaneGeo} material={antiqueBronzeMat} />
        </group>
      </group>
    </group>
  );
}
