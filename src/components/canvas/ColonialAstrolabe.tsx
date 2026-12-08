"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothScroll } from "@/lib/scrollStore";

const RIVET_COUNT = 36;
const DARK_NODE_COUNT = 32;

function seeded(n: number): number {
  const s = Math.sin(n * 113.7 + 29.3) * 43758.5453;
  return s - Math.floor(s);
}

function createAstrolabeScaleTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#B8842E";
  ctx.fillRect(0, 0, 1024, 128);

  // Subtle brushed patina bands
  ctx.fillStyle = "rgba(42, 24, 8, 0.35)";
  ctx.fillRect(0, 0, 1024, 12);
  ctx.fillRect(0, 116, 1024, 12);

  // Graduated astronomical degree tick marks around the entire 360-degree ring
  for (let i = 0; i < 120; i++) {
    const x = (i / 120) * 1024;
    const major = i % 10 === 0;
    const mid = i % 5 === 0;
    const h = major ? 44 : mid ? 28 : 16;
    ctx.fillStyle = major ? "#FFF0C8" : "rgba(28, 16, 4, 0.72)";
    ctx.fillRect(x, 14, major ? 3 : 1.5, h);
    ctx.fillRect(x, 114 - h * 0.6, major ? 2.5 : 1.2, h * 0.6);
  }

  // Cardinal cartographic markers
  const labels = ["N", "30", "60", "E", "120", "150", "S", "210", "240", "W", "300", "330"];
  ctx.fillStyle = "#FFF0C8";
  ctx.font = '500 28px "Playfair Display", Georgia, serif';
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

// High-craft Chapter VII companion sculpture orbiting the DNA Double Helix:
// Antique Brass Armillary Sphere & Colonial Astrolabe with engraved degree bands,
// riveted ecliptic ring, precision sighting alidade, and sweeping golden beam
// illuminating dark obsidian nodes emerging around the helix ("A colony of inconsistent color" / "patches of darkness").
export default function ColonialAstrolabe() {
  const outerMeridianRef = useRef<THREE.Group>(null);
  const eclipticRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Group>(null);
  const alidadeRef = useRef<THREE.Group>(null);
  const rakingLightRef = useRef<THREE.PointLight>(null);
  const rivetsRef = useRef<THREE.InstancedMesh>(null);
  const darkNodesRef = useRef<THREE.InstancedMesh>(null);
  const nodeBezelsRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const nodeSeeds = useMemo(
    () =>
      Array.from({ length: DARK_NODE_COUNT }, (_, i) => ({
        u: i / DARK_NODE_COUNT,
        angle: (i / DARK_NODE_COUNT) * Math.PI * 5.2 + seeded(i * 3 + 1) * 0.6,
        radius: 0.92 + seeded(i * 3 + 2) * 0.58,
        y: (i / DARK_NODE_COUNT - 0.5) * 3.6 + (seeded(i * 3 + 3) - 0.5) * 0.25,
        scale: 0.55 + seeded(i * 5 + 2) * 0.85,
      })),
    []
  );

  const {
    outerBandGeo,
    outerTrimGeo,
    eclipticBandGeo,
    innerRingGeo,
    alidadeBarGeo,
    vaneGeo,
    throneGeo,
    rivetGeo,
    darkNodeGeo,
    nodeBezelGeo,
    scaleBrassMat,
    goldMat,
    antiqueBronzeMat,
    obsidianNodeMat,
    scaleTex,
  } = useMemo(() => {
    const sTex = createAstrolabeScaleTexture();

    // 1. Graduated outer meridian band (open hollow cylinder with engraved degree scale)
    const oBand = new THREE.CylinderGeometry(1.78, 1.78, 0.16, 128, 1, true);
    const oTrim = new THREE.TorusGeometry(1.78, 0.022, 16, 128);

    // 2. Tilted ecliptic zodiac band
    const ecBand = new THREE.CylinderGeometry(1.56, 1.56, 0.22, 128, 1, true);

    // 3. Inner equinoctial colure ring
    const inRing = new THREE.TorusGeometry(1.36, 0.024, 18, 128);

    // 4. Precision beveled sighting alidade ruler bar
    const alShape = new THREE.Shape();
    alShape.moveTo(-1.34, -0.028);
    alShape.lineTo(-0.22, -0.055);
    alShape.lineTo(0.22, -0.055);
    alShape.lineTo(1.34, -0.028);
    alShape.lineTo(1.42, 0);
    alShape.lineTo(1.34, 0.028);
    alShape.lineTo(0.22, 0.055);
    alShape.lineTo(-0.22, 0.055);
    alShape.lineTo(-1.34, 0.028);
    alShape.lineTo(-1.42, 0);
    alShape.closePath();
    const alGeo = new THREE.ExtrudeGeometry(alShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 4,
    });
    alGeo.translate(0, 0, -0.012);

    // Sighting pinhole vanes rising off alidade bar
    const vGeo = new THREE.BoxGeometry(0.032, 0.18, 0.09);

    // 5. Turned Baroque astrolabe suspension throne at top
    const throneProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.14, 0.0),
      new THREE.Vector2(0.11, 0.055),
      new THREE.Vector2(0.055, 0.11),
      new THREE.Vector2(0.088, 0.16),
      new THREE.Vector2(0.048, 0.22),
      new THREE.Vector2(0.0, 0.24),
    ];
    const thGeo = new THREE.LatheGeometry(throneProfile, 48);

    // Rivets & obsidian freckle nodes
    const rvGeo = new THREE.SphereGeometry(0.018, 10, 10);
    const dnGeo = new THREE.SphereGeometry(0.055, 18, 18);
    dnGeo.scale(1.0, 1.0, 0.62);
    const nbGeo = new THREE.TorusGeometry(0.058, 0.011, 10, 24);

    const scMat = new THREE.MeshStandardMaterial({
      map: sTex,
      metalness: 0.9,
      roughness: 0.26,
      side: THREE.DoubleSide,
    });

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#6E4A0E",
      emissiveIntensity: 0.18,
      metalness: 0.96,
      roughness: 0.15,
    });

    const bzMat = new THREE.MeshStandardMaterial({
      color: "#A47224",
      metalness: 0.88,
      roughness: 0.3,
    });

    const obsMat = new THREE.MeshPhysicalMaterial({
      color: "#1B120C",
      emissive: "#2A1204",
      emissiveIntensity: 0.22,
      metalness: 0.45,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    return {
      outerBandGeo: oBand,
      outerTrimGeo: oTrim,
      eclipticBandGeo: ecBand,
      innerRingGeo: inRing,
      alidadeBarGeo: alGeo,
      vaneGeo: vGeo,
      throneGeo: thGeo,
      rivetGeo: rvGeo,
      darkNodeGeo: dnGeo,
      nodeBezelGeo: nbGeo,
      scaleBrassMat: scMat,
      goldMat: gMat,
      antiqueBronzeMat: bzMat,
      obsidianNodeMat: obsMat,
      scaleTex: sTex,
    };
  }, []);

  useEffect(() => {
    const rv = rivetsRef.current;
    if (!rv) return;
    const d = new THREE.Object3D();
    for (let i = 0; i < RIVET_COUNT; i++) {
      const a = (i / RIVET_COUNT) * Math.PI * 2;
      d.position.set(Math.cos(a) * 1.57, 0, Math.sin(a) * 1.57);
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
      rivetGeo.dispose();
      darkNodeGeo.dispose();
      nodeBezelGeo.dispose();
      scaleBrassMat.dispose();
      goldMat.dispose();
      antiqueBronzeMat.dispose();
      obsidianNodeMat.dispose();
      scaleTex.dispose();
    };
  }, [
    outerBandGeo,
    outerTrimGeo,
    eclipticBandGeo,
    innerRingGeo,
    alidadeBarGeo,
    vaneGeo,
    throneGeo,
    rivetGeo,
    darkNodeGeo,
    nodeBezelGeo,
    scaleBrassMat,
    goldMat,
    antiqueBronzeMat,
    obsidianNodeMat,
    scaleTex,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s7 = smoothScroll.s7;

    if (outerMeridianRef.current) {
      outerMeridianRef.current.rotation.set(0.22, s7 * 1.2 + t * 0.08, 0.14);
    }
    if (eclipticRef.current) {
      eclipticRef.current.rotation.set(0.44 + Math.sin(t * 0.25) * 0.05, -s7 * 1.65 - t * 0.12, 0.38);
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.set(0.18 + s7 * 0.85, s7 * 2.1 + t * 0.15, -0.28);
    }
    if (alidadeRef.current) {
      alidadeRef.current.rotation.z = 0.35 + s7 * Math.PI * 1.25 + Math.sin(t * 0.3) * 0.08;
    }

    // Sweeping golden illumination light grazing across the obsidian patches on the helix
    if (rakingLightRef.current) {
      const a = t * 0.65 + s7 * Math.PI * 2;
      rakingLightRef.current.position.set(Math.cos(a) * 1.85, Math.sin(a * 0.7) * 1.4, 1.1);
    }

    const dnMesh = darkNodesRef.current;
    const nbMesh = nodeBezelsRef.current;
    if (dnMesh && nbMesh) {
      const emerge = THREE.MathUtils.smoothstep(s7, 0.18, 0.78);
      for (let i = 0; i < DARK_NODE_COUNT; i++) {
        const s = nodeSeeds[i];
        const a = s.angle + t * 0.1 + s7 * 1.3;
        const r = s.radius + emerge * 0.14;
        dummy.position.set(Math.cos(a) * r, s.y, Math.sin(a) * r * 0.85);
        dummy.rotation.set(0, -a + Math.PI / 2, 0);
        dummy.scale.setScalar(s.scale * (0.72 + emerge * 0.36));
        dummy.updateMatrix();
        dnMesh.setMatrixAt(i, dummy.matrix);
        nbMesh.setMatrixAt(i, dummy.matrix);
      }
      dnMesh.instanceMatrix.needsUpdate = true;
      nbMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Sweeping golden beam ("light enough to illuminate the patches of darkness") */}
      <pointLight
        ref={rakingLightRef}
        color="#FF9E40"
        intensity={3.6}
        distance={5.2}
        decay={2}
      />

      {/* Outer Graduated Meridian Ring + Baroque Suspension Throne */}
      <group ref={outerMeridianRef}>
        <mesh geometry={outerBandGeo} material={scaleBrassMat} rotation={[Math.PI / 2, 0, 0]} />
        <mesh position={[0, 0, 0.08]} geometry={outerTrimGeo} material={goldMat} />
        <mesh position={[0, 0, -0.08]} geometry={outerTrimGeo} material={goldMat} />

        {/* North pole suspension throne + hanging ring */}
        <mesh position={[0, 1.78, 0]} geometry={throneGeo} material={goldMat} />
        <mesh position={[0, 2.09, 0]} material={goldMat}>
          <torusGeometry args={[0.12, 0.022, 16, 48]} />
        </mesh>

        {/* Equatorial cardinal compass fin pins */}
        <mesh position={[1.82, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={goldMat}>
          <coneGeometry args={[0.045, 0.14, 16]} />
        </mesh>
        <mesh position={[-1.82, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={goldMat}>
          <coneGeometry args={[0.045, 0.14, 16]} />
        </mesh>
      </group>

      {/* Tilted Ecliptic Colonial Latitude Band with 36 raised brass rivets */}
      <group ref={eclipticRef}>
        <mesh geometry={eclipticBandGeo} material={scaleBrassMat} />
        <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]} material={antiqueBronzeMat}>
          <torusGeometry args={[1.56, 0.018, 12, 112]} />
        </mesh>
        <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]} material={antiqueBronzeMat}>
          <torusGeometry args={[1.56, 0.018, 12, 112]} />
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
          <mesh position={[-0.95, 0.1, 0]} geometry={vaneGeo} material={antiqueBronzeMat} />
          <mesh position={[0.95, 0.1, 0]} geometry={vaneGeo} material={antiqueBronzeMat} />
          <mesh material={goldMat} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.055, 28]} />
          </mesh>
        </group>
      </group>

      {/* Emerging dark-obsidian freckle nodes rimmed in burnished gold */}
      <instancedMesh
        ref={darkNodesRef}
        args={[darkNodeGeo, obsidianNodeMat, DARK_NODE_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={nodeBezelsRef}
        args={[nodeBezelGeo, goldMat, DARK_NODE_COUNT]}
        frustumCulled={false}
      />
    </group>
  );
}
