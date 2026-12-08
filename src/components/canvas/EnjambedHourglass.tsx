"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothScroll } from "@/lib/scrollStore";

const SAND_GRAIN_COUNT = 42;

function seeded(n: number): number {
  const s = Math.sin(n * 83.9 + 31.4) * 43758.5453;
  return s - Math.floor(s);
}

// High-craft Chapter IX companion sculpture alongside the DNA Double Helix:
// 1. Turned Brass & Blown-Glass Hourglass with fluted pillars, draining upper sand, accumulating lower sand, and 42 falling grains ("Sometimes I forget" -> "When I was younger")
// 2. Paired Enjambed Golden Couplet Ribbons spilling unbroken across 3 horizontal bronze stanza-break rings ("patches / of darkness", "double-helix / of a body")
export default function EnjambedHourglass() {
  const hourglassGroupRef = useRef<THREE.Group>(null);
  const ribbonsGroupRef = useRef<THREE.Group>(null);
  const upperSandRef = useRef<THREE.Mesh>(null);
  const lowerSandRef = useRef<THREE.Mesh>(null);
  const grainsRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorPresent = useMemo(() => new THREE.Color("#F6D482"), []);
  const colorPast = useMemo(() => new THREE.Color("#E86A17"), []);
  const colorScratch = useMemo(() => new THREE.Color(), []);

  const grainSeeds = useMemo(
    () =>
      Array.from({ length: SAND_GRAIN_COUNT }, (_, i) => ({
        offset: i / SAND_GRAIN_COUNT,
        xJitter: (seeded(i * 3 + 1) - 0.5) * 0.032,
        zJitter: (seeded(i * 3 + 2) - 0.5) * 0.032,
        scale: 0.6 + seeded(i * 3 + 3) * 0.85,
      })),
    []
  );

  const {
    ampouleGeo,
    endPlateGeo,
    pillarGeo,
    upperSandGeo,
    lowerSandGeo,
    grainGeo,
    stanzaRingGeo,
    ribbonGeos,
    goldMat,
    brassMat,
    obsidianMat,
    glassMat,
    sandMat,
    stanzaRingMat,
    ribbonMat,
  } = useMemo(() => {
    // 1. 96-segment blown-glass hourglass ampoule profile (smooth double bulb with narrow pinched neck)
    const glassProfile: THREE.Vector2[] = [];
    const steps = 44;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 bottom -> 1 top
      const y = (u - 0.5) * 1.48;
      const dist = Math.abs(u - 0.5) * 2; // 0 at waist -> 1 at ends
      // Elegant blown-glass bell curve: pinched 0.055 neck swelling to 0.42 bulbs, flattening cleanly at caps
      const swell = Math.sin(Math.pow(dist, 0.72) * Math.PI * 0.84);
      const r = 0.055 + swell * 0.365;
      glassProfile.push(new THREE.Vector2(r, y));
    }
    const ampGeo = new THREE.LatheGeometry(glassProfile, 96);
    ampGeo.computeVertexNormals();

    // 2. Stepped beveled octagonal architectural brass end-plate
    const oct = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const r = 0.58;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) oct.moveTo(x, y);
      else oct.lineTo(x, y);
    }
    oct.closePath();
    const plateGeo = new THREE.ExtrudeGeometry(oct, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 5,
    });
    plateGeo.rotateX(Math.PI / 2);
    plateGeo.translate(0, 0.0375, 0);
    plateGeo.computeVertexNormals();

    // 3. Turned fluted brass corner support pillar with waist moldings & finials
    const pilProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.052, 0.0),
      new THREE.Vector2(0.052, 0.05),
      new THREE.Vector2(0.032, 0.1),
      new THREE.Vector2(0.026, 0.72),
      new THREE.Vector2(0.044, 0.78), // center decorative ring
      new THREE.Vector2(0.026, 0.84),
      new THREE.Vector2(0.032, 1.46),
      new THREE.Vector2(0.052, 1.51),
      new THREE.Vector2(0.052, 1.56),
      new THREE.Vector2(0.0, 1.56),
    ];
    const pilGeo = new THREE.LatheGeometry(pilProfile, 32);
    pilGeo.translate(0, -0.78, 0);

    // 4. Upper draining sand cone & lower accumulating sand mound
    const uSand = new THREE.ConeGeometry(0.31, 0.54, 48);
    uSand.rotateX(Math.PI);
    uSand.translate(0, 0.27, 0);

    const lSand = new THREE.ConeGeometry(0.35, 0.48, 48);
    lSand.translate(0, 0.24, 0);

    // Falling golden sand grain
    const grGeo = new THREE.OctahedronGeometry(0.014, 1);

    // 5. Horizontal bronze stanza-break divider rings encircling the DNA helix
    const stRingGeo = new THREE.TorusGeometry(1.52, 0.012, 12, 112);
    stRingGeo.rotateX(Math.PI / 2);

    // 6. 3 pairs of continuous Enjambed Gold Couplet Ribbons spilling unbroken across the stanza planes
    const rGeos: THREE.TubeGeometry[] = [];
    for (let pair = 0; pair < 3; pair++) {
      const baseAngle = (pair / 3) * Math.PI * 2;
      for (const offset of [-0.14, 0.14]) {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 36; k++) {
          const u = k / 36;
          const y = (u - 0.5) * 4.4;
          const a = baseAngle + offset + u * Math.PI * 1.45;
          const rad = 1.42 + Math.sin(u * Math.PI * 3) * 0.14;
          pts.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad));
        }
        rGeos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.018, 10, false));
      }
    }

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#6E4A0E",
      emissiveIntensity: 0.18,
      metalness: 0.96,
      roughness: 0.15,
    });

    const bMat = new THREE.MeshStandardMaterial({
      color: "#B9842E",
      metalness: 0.9,
      roughness: 0.26,
    });

    const obMat = new THREE.MeshStandardMaterial({
      color: "#151210",
      metalness: 0.75,
      roughness: 0.22,
    });

    const glMat = new THREE.MeshPhysicalMaterial({
      color: "#FFF4DE",
      metalness: 0.08,
      roughness: 0.06,
      transmission: 0.72,
      thickness: 0.35,
      ior: 1.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });

    const sMat = new THREE.MeshStandardMaterial({
      color: "#F3BE5A",
      emissive: "#B85C12",
      emissiveIntensity: 0.42,
      metalness: 0.52,
      roughness: 0.48,
    });

    const stMat = new THREE.MeshStandardMaterial({
      color: "#C4903A",
      emissive: "#5A3808",
      emissiveIntensity: 0.2,
      metalness: 0.92,
      roughness: 0.24,
      transparent: true,
      opacity: 0.65,
    });

    const rbMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#B85C12",
      emissiveIntensity: 0.34,
      metalness: 0.94,
      roughness: 0.18,
    });

    return {
      ampouleGeo: ampGeo,
      endPlateGeo: plateGeo,
      pillarGeo: pilGeo,
      upperSandGeo: uSand,
      lowerSandGeo: lSand,
      grainGeo: grGeo,
      stanzaRingGeo: stRingGeo,
      ribbonGeos: rGeos,
      goldMat: gMat,
      brassMat: bMat,
      obsidianMat: obMat,
      glassMat: glMat,
      sandMat: sMat,
      stanzaRingMat: stMat,
      ribbonMat: rbMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      ampouleGeo.dispose();
      endPlateGeo.dispose();
      pillarGeo.dispose();
      upperSandGeo.dispose();
      lowerSandGeo.dispose();
      grainGeo.dispose();
      stanzaRingGeo.dispose();
      ribbonGeos.forEach((g) => g.dispose());
      goldMat.dispose();
      brassMat.dispose();
      obsidianMat.dispose();
      glassMat.dispose();
      sandMat.dispose();
      stanzaRingMat.dispose();
      ribbonMat.dispose();
    };
  }, [
    ampouleGeo,
    endPlateGeo,
    pillarGeo,
    upperSandGeo,
    lowerSandGeo,
    grainGeo,
    stanzaRingGeo,
    ribbonGeos,
    goldMat,
    brassMat,
    obsidianMat,
    glassMat,
    sandMat,
    stanzaRingMat,
    ribbonMat,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s9 = smoothScroll.s9;

    // Smooth temporal tone shift: present bright gold -> nostalgic warm terracotta-amber ("When I was younger")
    const timeShift = THREE.MathUtils.smoothstep(s9, 0.32, 0.78);
    colorScratch.copy(colorPresent).lerp(colorPast, timeShift);
    ribbonMat.color.copy(colorScratch);

    if (ribbonsGroupRef.current) {
      ribbonsGroupRef.current.rotation.y = -s9 * 0.95 - t * 0.08;
    }

    if (hourglassGroupRef.current) {
      hourglassGroupRef.current.position.set(1.18, -0.58 + Math.sin(t * 0.55) * 0.05, 0.65);
      hourglassGroupRef.current.rotation.set(
        0.12,
        0.35 + s9 * 0.85 + Math.sin(t * 0.32) * 0.08,
        -0.12 + timeShift * 0.16
      );
    }

    // Drain upper sand & build lower sand pile smoothly with scroll progress
    const drain = THREE.MathUtils.clamp(0.18 + s9 * 0.72, 0.12, 0.92);
    if (upperSandRef.current) {
      const rem = 1 - drain * 0.78;
      upperSandRef.current.scale.set(rem, rem, rem);
    }
    if (lowerSandRef.current) {
      const fill = 0.26 + drain * 0.74;
      lowerSandRef.current.scale.set(fill, fill, fill);
    }

    // Stream of luminous golden sand grains falling through the hourglass waist
    const gMesh = grainsRef.current;
    if (gMesh) {
      for (let i = 0; i < SAND_GRAIN_COUNT; i++) {
        const s = grainSeeds[i];
        const fall = (t * 0.42 + s.offset) % 1;
        const y = THREE.MathUtils.lerp(0.06, -0.68, fall);
        const spread = fall * 0.04;
        dummy.position.set(
          s.xJitter * (0.4 + fall),
          y,
          s.zJitter * (0.4 + fall) + Math.sin(fall * 6 + i) * spread * 0.25
        );
        dummy.rotation.set(t + i, t * 1.4, 0);
        dummy.scale.setScalar(s.scale * (1 - fall * 0.25));
        dummy.updateMatrix();
        gMesh.setMatrixAt(i, dummy.matrix);
      }
      gMesh.instanceMatrix.needsUpdate = true;
    }
  });

  const pillarAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];

  return (
    <group>
      {/* Enjambed Golden Couplet Ribbons spilling unbroken across 3 bronze stanza-break planes */}
      <group ref={ribbonsGroupRef}>
        {[-1.35, 0, 1.35].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]} geometry={stanzaRingGeo} material={stanzaRingMat} />
        ))}
        {ribbonGeos.map((geo, idx) => (
          <mesh key={idx} geometry={geo} material={ribbonMat} />
        ))}
      </group>

      {/* Turned Brass & Blown-Glass Hourglass ("Sometimes I forget" -> "When I was younger") */}
      <group ref={hourglassGroupRef} scale={0.68}>
        {/* Top & Bottom Stepped Octagonal Brass Plates with Obsidian Inlays */}
        <mesh position={[0, 0.78, 0]} geometry={endPlateGeo} material={goldMat} />
        <mesh position={[0, 0.83, 0]} material={obsidianMat}>
          <cylinderGeometry args={[0.38, 0.38, 0.024, 32]} />
        </mesh>

        <mesh position={[0, -0.78, 0]} geometry={endPlateGeo} material={goldMat} />
        <mesh position={[0, -0.83, 0]} material={obsidianMat}>
          <cylinderGeometry args={[0.38, 0.38, 0.024, 32]} />
        </mesh>

        {/* 4 Turned Fluted Corner Support Pillars */}
        {pillarAngles.map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44]}
            geometry={pillarGeo}
            material={brassMat}
          />
        ))}

        {/* Blown-Glass Clearcoat Ampoule */}
        <mesh geometry={ampouleGeo} material={glassMat} />

        {/* Brass Collar Ring at Pinched Waist */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <torusGeometry args={[0.072, 0.014, 12, 36]} />
        </mesh>

        {/* Upper Draining & Lower Accumulating Golden Sand Cones */}
        <mesh ref={upperSandRef} position={[0, 0.04, 0]} geometry={upperSandGeo} material={sandMat} />
        <mesh
          ref={lowerSandRef}
          position={[0, -0.72, 0]}
          geometry={lowerSandGeo}
          material={sandMat}
        />

        {/* Animated Falling Stream of 42 Luminous Amber Sand Grains */}
        <instancedMesh
          ref={grainsRef}
          args={[grainGeo, sandMat, SAND_GRAIN_COUNT]}
          frustumCulled={false}
        />
      </group>
    </group>
  );
}
