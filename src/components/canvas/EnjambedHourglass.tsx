"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothSlotProgress } from "@/lib/scrollStore";

const SAND_GRAIN_COUNT = 54;
const FINIAL_COUNT = 16;

function seeded(n: number): number {
  const s = Math.sin(n * 83.9 + 31.4) * 43758.5453;
  return s - Math.floor(s);
}

// Solo Museum Hero Sculpture for Chapter IX Beats 3-5 ("Sometimes I forget" -> "When I was younger"):
// Monumental Horology-Grade Turned Brass & Optical Crystal Hourglass with double-stepped octagonal plates,
// 16 turned corner finials, 4 fluted brass support pillars, optical crystal double-bulb ampoule, and flowing luminous golden sand.
export default function EnjambedHourglass() {
  const hourglassGroupRef = useRef<THREE.Group>(null);
  const upperSandRef = useRef<THREE.Mesh>(null);
  const lowerSandRef = useRef<THREE.Mesh>(null);
  const grainsRef = useRef<THREE.InstancedMesh>(null);
  const finialsRef = useRef<THREE.InstancedMesh>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorPresent = useMemo(() => new THREE.Color("#FFE094"), []);
  const colorPast = useMemo(() => new THREE.Color("#FF8A38"), []);
  const colorScratch = useMemo(() => new THREE.Color(), []);

  const grainSeeds = useMemo(
    () =>
      Array.from({ length: SAND_GRAIN_COUNT }, (_, i) => ({
        offset: i / SAND_GRAIN_COUNT,
        xJitter: (seeded(i * 3 + 1) - 0.5) * 0.036,
        zJitter: (seeded(i * 3 + 2) - 0.5) * 0.036,
        scale: 0.65 + seeded(i * 3 + 3) * 0.9,
      })),
    []
  );

  const {
    ampouleGeo,
    outerPlateGeo,
    innerPlateGeo,
    pillarGeo,
    finialGeo,
    upperSandGeo,
    lowerSandGeo,
    grainGeo,
    goldMat,
    brassMat,
    obsidianMat,
    glassMat,
    sandMat,
  } = useMemo(() => {
    // 1. 128-segment optical blown-crystal hourglass double-bulb ampoule
    const glassProfile: THREE.Vector2[] = [];
    const steps = 56;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = (u - 0.5) * 1.66;
      const dist = Math.abs(u - 0.5) * 2;
      const swell = Math.sin(Math.pow(dist, 0.7) * Math.PI * 0.85);
      const r = 0.058 + swell * 0.44;
      glassProfile.push(new THREE.Vector2(r, y));
    }
    const ampGeo = new THREE.LatheGeometry(glassProfile, 128);
    ampGeo.computeVertexNormals();

    // 2. Double-stepped beveled octagonal brass architectural caps
    const makeOctPlate = (radius: number, depth: number) => {
      const oct = new THREE.Shape();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const x = Math.cos(a) * radius;
        const y = Math.sin(a) * radius;
        if (i === 0) oct.moveTo(x, y);
        else oct.lineTo(x, y);
      }
      oct.closePath();
      const g = new THREE.ExtrudeGeometry(oct, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 5,
      });
      g.rotateX(Math.PI / 2);
      g.translate(0, depth / 2, 0);
      g.computeVertexNormals();
      return g;
    };

    const oPlate = makeOctPlate(0.72, 0.072);
    const iPlate = makeOctPlate(0.61, 0.058);

    // 3. Turned architectural brass support column with beaded moldings & collars
    const pilProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.068, 0.0),
      new THREE.Vector2(0.068, 0.055),
      new THREE.Vector2(0.044, 0.12),
      new THREE.Vector2(0.032, 0.8),
      new THREE.Vector2(0.056, 0.86),
      new THREE.Vector2(0.032, 0.92),
      new THREE.Vector2(0.044, 1.6),
      new THREE.Vector2(0.068, 1.66),
      new THREE.Vector2(0.068, 1.72),
      new THREE.Vector2(0.0, 1.72),
    ];
    const pilGeo = new THREE.LatheGeometry(pilProfile, 40);
    pilGeo.translate(0, -0.86, 0);

    // 4. Turned decorative brass acorn finial on all 8 corners (top & bottom = 16)
    const finProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.036, 0.0),
      new THREE.Vector2(0.044, 0.035),
      new THREE.Vector2(0.024, 0.075),
      new THREE.Vector2(0.0, 0.095),
    ];
    const finGeo = new THREE.LatheGeometry(finProfile, 24);

    // 5. Draining upper sand funnel & accumulating lower sand mound
    const uSand = new THREE.ConeGeometry(0.36, 0.62, 56);
    uSand.rotateX(Math.PI);
    uSand.translate(0, 0.31, 0);

    const lSand = new THREE.ConeGeometry(0.42, 0.56, 56);
    lSand.translate(0, 0.28, 0);

    const grGeo = new THREE.OctahedronGeometry(0.015, 1);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F8DA8C",
      emissive: "#7A5210",
      emissiveIntensity: 0.24,
      metalness: 0.96,
      roughness: 0.14,
    });

    const bMat = new THREE.MeshStandardMaterial({
      color: "#C48E34",
      emissive: "#5E3C08",
      emissiveIntensity: 0.18,
      metalness: 0.92,
      roughness: 0.22,
    });

    const obMat = new THREE.MeshPhysicalMaterial({
      color: "#151210",
      metalness: 0.76,
      roughness: 0.18,
      clearcoat: 1.0,
    });

    const glMat = new THREE.MeshPhysicalMaterial({
      color: "#FFF6E4",
      metalness: 0.1,
      roughness: 0.04,
      ior: 1.5,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.2,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const sMat = new THREE.MeshStandardMaterial({
      color: "#F6C462",
      emissive: "#C86414",
      emissiveIntensity: 0.48,
      metalness: 0.56,
      roughness: 0.42,
    });

    return {
      ampouleGeo: ampGeo,
      outerPlateGeo: oPlate,
      innerPlateGeo: iPlate,
      pillarGeo: pilGeo,
      finialGeo: finGeo,
      upperSandGeo: uSand,
      lowerSandGeo: lSand,
      grainGeo: grGeo,
      goldMat: gMat,
      brassMat: bMat,
      obsidianMat: obMat,
      glassMat: glMat,
      sandMat: sMat,
    };
  }, []);

  useEffect(() => {
    const mesh = finialsRef.current;
    if (!mesh) return;
    const d = new THREE.Object3D();
    let idx = 0;
    for (const sign of [1, -1]) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        d.position.set(Math.cos(a) * 0.64, sign * 0.94, Math.sin(a) * 0.64);
        d.rotation.set(sign === 1 ? 0 : Math.PI, 0, 0);
        d.scale.setScalar(1);
        d.updateMatrix();
        mesh.setMatrixAt(idx++, d.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      ampouleGeo.dispose();
      outerPlateGeo.dispose();
      innerPlateGeo.dispose();
      pillarGeo.dispose();
      finialGeo.dispose();
      upperSandGeo.dispose();
      lowerSandGeo.dispose();
      grainGeo.dispose();
      goldMat.dispose();
      brassMat.dispose();
      obsidianMat.dispose();
      glassMat.dispose();
      sandMat.dispose();
    };
  }, [
    ampouleGeo,
    outerPlateGeo,
    innerPlateGeo,
    pillarGeo,
    finialGeo,
    upperSandGeo,
    lowerSandGeo,
    grainGeo,
    goldMat,
    brassMat,
    obsidianMat,
    glassMat,
    sandMat,
  ]);

  useFrame((state) => {
    const u = smoothSlotProgress["ch9-hourglass"];
    if (u <= 0.001 || u >= 0.999) return;
    const t = state.clock.getElapsedTime();
    // Smoothly drains sand and warms from bright present gold to nostalgic amber across Tech 17 (u ~ 0.17) -> Tech 18 (u ~ 0.52) -> Compare (u ~ 0.84)
    const timeShift = THREE.MathUtils.smoothstep(u, 0.14, 0.78);
    if (glowLightRef.current) {
      colorScratch.copy(colorPresent).lerp(colorPast, timeShift);
      glowLightRef.current.color.copy(colorScratch);
    }

    if (hourglassGroupRef.current) {
      hourglassGroupRef.current.position.set(0, Math.sin(t * 0.24) * 0.02, 0);
      hourglassGroupRef.current.rotation.set(
        0.1,
        0.2 + u * 0.72 + Math.sin(t * 0.16) * 0.03,
        -0.06 + timeShift * 0.12
      );
    }

    const drain = THREE.MathUtils.clamp(0.18 + timeShift * 0.74, 0.14, 0.92);
    if (upperSandRef.current) {
      const rem = 1 - drain * 0.78;
      upperSandRef.current.scale.set(rem, rem, rem);
    }
    if (lowerSandRef.current) {
      const fill = 0.24 + drain * 0.76;
      lowerSandRef.current.scale.set(fill, fill, fill);
    }

    const gMesh = grainsRef.current;
    if (gMesh) {
      for (let i = 0; i < SAND_GRAIN_COUNT; i++) {
        const s = grainSeeds[i];
        const fall = (t * 0.18 + s.offset) % 1;
        const y = THREE.MathUtils.lerp(0.06, -0.78, fall);
        dummy.position.set(s.xJitter * (0.35 + fall), y, s.zJitter * (0.35 + fall));
        dummy.rotation.set(t * 0.4 + i, t * 0.5, 0);
        dummy.scale.setScalar(s.scale * (1 - fall * 0.2));
        dummy.updateMatrix();
        gMesh.setMatrixAt(i, dummy.matrix);
      }
      gMesh.instanceMatrix.needsUpdate = true;
    }
  });

  const pillarAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];

  return (
    <group>
      <pointLight ref={glowLightRef} position={[0.6, 0.5, 2.0]} intensity={3.2} distance={6.0} />

      <group ref={hourglassGroupRef}>
        {/* Top & Bottom Double-Stepped Octagonal Brass Plates + Obsidian Inlays */}
        <mesh position={[0, 0.9, 0]} geometry={outerPlateGeo} material={goldMat} />
        <mesh position={[0, 0.83, 0]} geometry={innerPlateGeo} material={brassMat} />
        <mesh position={[0, 0.95, 0]} material={obsidianMat}>
          <cylinderGeometry args={[0.46, 0.46, 0.024, 40]} />
        </mesh>

        <mesh position={[0, -0.9, 0]} geometry={outerPlateGeo} material={goldMat} />
        <mesh position={[0, -0.83, 0]} geometry={innerPlateGeo} material={brassMat} />
        <mesh position={[0, -0.95, 0]} material={obsidianMat}>
          <cylinderGeometry args={[0.46, 0.46, 0.024, 40]} />
        </mesh>

        {/* 16 Turned Brass Corner Acorn Finials */}
        <instancedMesh
          ref={finialsRef}
          args={[finialGeo, goldMat, FINIAL_COUNT]}
          frustumCulled={false}
        />

        {/* 4 Turned Fluted Brass Corner Support Columns */}
        {pillarAngles.map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * 0.54, 0, Math.sin(a) * 0.54]}
            geometry={pillarGeo}
            material={brassMat}
          />
        ))}

        {/* Blown Optical Crystal Double-Bulb Ampoule */}
        <mesh geometry={ampouleGeo} material={glassMat} />

        {/* Turned Gold Collar Ring at Pinched Waist */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <torusGeometry args={[0.082, 0.018, 16, 48]} />
        </mesh>

        {/* Upper Draining & Lower Accumulating Golden Sand Cones */}
        <mesh ref={upperSandRef} position={[0, 0.05, 0]} geometry={upperSandGeo} material={sandMat} />
        <mesh
          ref={lowerSandRef}
          position={[0, -0.8, 0]}
          geometry={lowerSandGeo}
          material={sandMat}
        />

        {/* Animated Falling Stream of 54 Luminous Amber Sand Grains */}
        <instancedMesh
          ref={grainsRef}
          args={[grainGeo, sandMat, SAND_GRAIN_COUNT]}
          frustumCulled={false}
        />
      </group>
    </group>
  );
}
