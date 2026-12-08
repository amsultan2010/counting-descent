"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothScroll } from "@/lib/scrollStore";

const MILGRAIN_PER_RING = 28;

function createSignetSealTexture(roman: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Deep obsidian enamel field with warm vignette
  const bg = ctx.createRadialGradient(256, 256, 30, 256, 256, 240);
  bg.addColorStop(0, "#231B14");
  bg.addColorStop(0.75, "#110D0A");
  bg.addColorStop(1, "#090705");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Fine concentric engine-turned gold guilloché border
  ctx.strokeStyle = "rgba(243, 206, 122, 0.42)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(243, 206, 122, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(256, 256, 192, 0, Math.PI * 2);
  ctx.stroke();

  // Radial sunburst ticks around perimeter
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r0 = i % 4 === 0 ? 194 : 202;
    const r1 = 211;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
    ctx.lineTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
    ctx.strokeStyle = i % 4 === 0 ? "rgba(255, 138, 56, 0.65)" : "rgba(243, 206, 122, 0.35)";
    ctx.lineWidth = i % 4 === 0 ? 2.5 : 1.2;
    ctx.stroke();
  }

  // Embossed serif generational Roman numeral (I, II, III)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#F6D482";
  ctx.font = '500 176px "Playfair Display", Georgia, serif';
  ctx.fillText(roman, 256, 264);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBrushedGoldBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    const shade = 112 + Math.round(Math.sin(y * 1.7) * 18);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.needsUpdate = true;
  return tex;
}

interface SingleSignetProps {
  roman: string;
  goldMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
  obsidianMat: THREE.MeshStandardMaterial;
  bandGeo: THREE.LatheGeometry;
  bezelGeo: THREE.ExtrudeGeometry;
  shoulderGeo: THREE.ExtrudeGeometry;
  inlayGeo: THREE.CylinderGeometry;
  beadGeo: THREE.SphereGeometry;
  sealMat: THREE.MeshStandardMaterial;
}

function SingleSignetRing({
  goldMat,
  brassMat,
  bandGeo,
  bezelGeo,
  shoulderGeo,
  inlayGeo,
  beadGeo,
  sealMat,
}: SingleSignetProps) {
  const milgrainRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = milgrainRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < MILGRAIN_PER_RING; i++) {
      const a = (i / MILGRAIN_PER_RING) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.148, 0.398, Math.sin(a) * 0.19);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* 96-segment comfort-fit cathedral gold band */}
      <mesh geometry={bandGeo} material={goldMat} rotation={[Math.PI / 2, 0, 0]} />

      {/* Twin recessed burnished-brass side groove bands */}
      <mesh position={[0, 0, 0.088]} material={brassMat}>
        <torusGeometry args={[0.375, 0.011, 14, 72]} />
      </mesh>
      <mesh position={[0, 0, -0.088]} material={brassMat}>
        <torusGeometry args={[0.375, 0.011, 14, 72]} />
      </mesh>

      {/* Tapered cathedral shoulders flaring up into the signet crown */}
      <mesh position={[0, 0.25, 0]} geometry={shoulderGeo} material={goldMat} />

      {/* Stepped beveled oval signet bezel crown */}
      <mesh
        position={[0, 0.355, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        geometry={bezelGeo}
        material={goldMat}
      />

      {/* Recessed obsidian enamel seal plate with engraved Roman generation numeral */}
      <mesh position={[0, 0.395, 0]} geometry={inlayGeo} material={sealMat} />

      {/* 28 instanced 24k milgrain beads encircling the signet bezel */}
      <instancedMesh
        ref={milgrainRef}
        args={[beadGeo, goldMat, MILGRAIN_PER_RING]}
        frustumCulled={false}
      />
    </group>
  );
}

// High-craft Three-Generation Interlocking 24k Gold Signet Rings ("named after my father / who was named after his father")
// Rings I & II stay tightly linked near the rifle; Ring III physically pulls free on scroll as the speaker tries to "disentangle".
export default function LineageSignetRings() {
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const tetherRef = useRef<THREE.Mesh>(null);

  const {
    bandGeo,
    bezelGeo,
    shoulderGeo,
    inlayGeo,
    beadGeo,
    tetherGeo,
    goldMat,
    brassMat,
    obsidianMat,
    tetherMat,
    sealMat1,
    sealMat2,
    sealMat3,
    textures,
  } = useMemo(() => {
    const brushedBump = createBrushedGoldBumpTexture();
    const sealTex1 = createSignetSealTexture("I");
    const sealTex2 = createSignetSealTexture("II");
    const sealTex3 = createSignetSealTexture("III");

    // 1. 96-segment high-poly cathedral ring band with chamfered interior and stepped outer rim
    const bandProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.32, -0.095),
      new THREE.Vector2(0.338, -0.11),
      new THREE.Vector2(0.382, -0.102),
      new THREE.Vector2(0.402, -0.068),
      new THREE.Vector2(0.408, 0.0),
      new THREE.Vector2(0.402, 0.068),
      new THREE.Vector2(0.382, 0.102),
      new THREE.Vector2(0.338, 0.11),
      new THREE.Vector2(0.32, 0.095),
      new THREE.Vector2(0.312, 0.0),
      new THREE.Vector2(0.32, -0.095),
    ];
    const bGeo = new THREE.LatheGeometry(bandProfile, 96);
    bGeo.computeVertexNormals();

    // 2. Stepped beveled oval signet bezel crown
    const ovalShape = new THREE.Shape();
    ovalShape.absellipse(0, 0, 0.17, 0.215, 0, Math.PI * 2, false, 0);
    const bzGeo = new THREE.ExtrudeGeometry(ovalShape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 6,
      curveSegments: 48,
    });
    bzGeo.translate(0, 0, -0.021);
    bzGeo.computeVertexNormals();

    // 3. Sculpted cathedral shoulder bridge uniting shank and signet head
    const shoulderShape = new THREE.Shape();
    shoulderShape.moveTo(-0.26, -0.02);
    shoulderShape.quadraticCurveTo(-0.18, 0.12, -0.14, 0.12);
    shoulderShape.lineTo(0.14, 0.12);
    shoulderShape.quadraticCurveTo(0.18, 0.12, 0.26, -0.02);
    shoulderShape.lineTo(0.18, -0.04);
    shoulderShape.lineTo(-0.18, -0.04);
    shoulderShape.closePath();
    const shGeo = new THREE.ExtrudeGeometry(shoulderShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 5,
    });
    shGeo.translate(0, 0, -0.11);
    shGeo.computeVertexNormals();

    // 4. Recessed oval obsidian seal inlay disc
    const inGeo = new THREE.CylinderGeometry(0.138, 0.138, 0.02, 48);
    inGeo.scale(1.0, 1.0, 1.28);

    // 5. Milgrain gold bead
    const bdGeo = new THREE.SphereGeometry(0.012, 12, 12);

    // 6. Fine vertical gold filament tether anchoring the ring chain toward the rifle
    const tetherCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.05, 0),
      new THREE.Vector3(0.06, -0.45, 0.04),
      new THREE.Vector3(-0.04, 0.25, -0.03),
      new THREE.Vector3(0.03, 0.85, 0.02),
    ]);
    const tGeo = new THREE.TubeGeometry(tetherCurve, 48, 0.008, 10, false);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F6D482",
      emissive: "#6E4A0E",
      emissiveIntensity: 0.18,
      metalness: 0.96,
      roughness: 0.15,
      bumpMap: brushedBump,
      bumpScale: 0.004,
    });

    const brMat = new THREE.MeshStandardMaterial({
      color: "#B9842E",
      metalness: 0.9,
      roughness: 0.28,
    });

    const obMat = new THREE.MeshStandardMaterial({
      color: "#14110E",
      metalness: 0.72,
      roughness: 0.22,
    });

    const thMat = new THREE.MeshStandardMaterial({
      color: "#FF8A38",
      emissive: "#B8490A",
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.82,
    });

    const makeSealMat = (tex: THREE.CanvasTexture) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        metalness: 0.48,
        roughness: 0.26,
      });

    return {
      bandGeo: bGeo,
      bezelGeo: bzGeo,
      shoulderGeo: shGeo,
      inlayGeo: inGeo,
      beadGeo: bdGeo,
      tetherGeo: tGeo,
      goldMat: gMat,
      brassMat: brMat,
      obsidianMat: obMat,
      tetherMat: thMat,
      sealMat1: makeSealMat(sealTex1),
      sealMat2: makeSealMat(sealTex2),
      sealMat3: makeSealMat(sealTex3),
      textures: [brushedBump, sealTex1, sealTex2, sealTex3],
    };
  }, []);

  useEffect(() => {
    return () => {
      bandGeo.dispose();
      bezelGeo.dispose();
      shoulderGeo.dispose();
      inlayGeo.dispose();
      beadGeo.dispose();
      tetherGeo.dispose();
      goldMat.dispose();
      brassMat.dispose();
      obsidianMat.dispose();
      tetherMat.dispose();
      sealMat1.dispose();
      sealMat2.dispose();
      sealMat3.dispose();
      textures.forEach((t) => t.dispose());
    };
  }, [
    bandGeo,
    bezelGeo,
    shoulderGeo,
    inlayGeo,
    beadGeo,
    tetherGeo,
    goldMat,
    brassMat,
    obsidianMat,
    tetherMat,
    sealMat1,
    sealMat2,
    sealMat3,
    textures,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const s4 = smoothScroll.s4;
    // Rings stay tightly interlinked through Opener + Technique 1, then Ring III pulls free during Technique 3 ("disentangle")
    const pullFree = THREE.MathUtils.smoothstep(s4, 0.52, 0.86);

    if (ring1Ref.current) {
      ring1Ref.current.position.set(0, -0.42 + Math.sin(t * 0.65) * 0.02, 0);
      ring1Ref.current.rotation.set(0.32, 0.35 + t * 0.16, 0.12);
    }
    if (ring2Ref.current) {
      ring2Ref.current.position.set(
        0.04 + pullFree * 0.1,
        0.08 + Math.sin(t * 0.65 + 1.2) * 0.025 + pullFree * 0.08,
        0.02
      );
      ring2Ref.current.rotation.set(0.28, -0.85 - t * 0.18, 0.88 - pullFree * 0.18);
    }
    if (ring3Ref.current) {
      ring3Ref.current.position.set(
        -0.02 + pullFree * 0.32,
        0.58 + Math.sin(t * 0.65 + 2.4) * 0.025 + pullFree * 0.52,
        0.05 + pullFree * 0.14
      );
      ring3Ref.current.rotation.set(0.34 - pullFree * 0.24, 0.45 + t * 0.22, -0.14 + pullFree * 0.26);
    }
    if (tetherRef.current) {
      tetherMat.opacity = THREE.MathUtils.lerp(0.82, 0.16, pullFree);
    }
  });

  return (
    <group>
      <mesh ref={tetherRef} geometry={tetherGeo} material={tetherMat} />

      <group ref={ring1Ref}>
        <SingleSignetRing
          roman="I"
          goldMat={goldMat}
          brassMat={brassMat}
          obsidianMat={obsidianMat}
          bandGeo={bandGeo}
          bezelGeo={bezelGeo}
          shoulderGeo={shoulderGeo}
          inlayGeo={inlayGeo}
          beadGeo={beadGeo}
          sealMat={sealMat1}
        />
      </group>

      <group ref={ring2Ref}>
        <SingleSignetRing
          roman="II"
          goldMat={goldMat}
          brassMat={brassMat}
          obsidianMat={obsidianMat}
          bandGeo={bandGeo}
          bezelGeo={bezelGeo}
          shoulderGeo={shoulderGeo}
          inlayGeo={inlayGeo}
          beadGeo={beadGeo}
          sealMat={sealMat2}
        />
      </group>

      <group ref={ring3Ref}>
        <SingleSignetRing
          roman="III"
          goldMat={goldMat}
          brassMat={brassMat}
          obsidianMat={obsidianMat}
          bandGeo={bandGeo}
          bezelGeo={bezelGeo}
          shoulderGeo={shoulderGeo}
          inlayGeo={inlayGeo}
          beadGeo={beadGeo}
          sealMat={sealMat3}
        />
      </group>
    </group>
  );
}
