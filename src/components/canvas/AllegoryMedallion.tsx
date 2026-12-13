"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { canvasToDataTexture } from "@/lib/canvasTexture";
import { smoothSlotProgress } from "@/lib/scrollStore";

const STUD_COUNT = 24;

function createCampaignMedalTexture(): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);

  const grad = ctx.createRadialGradient(480, 460, 40, 512, 512, 490);
  grad.addColorStop(0, "#EBC06A");
  grad.addColorStop(0.58, "#BA852D");
  grad.addColorStop(0.88, "#6E4810");
  grad.addColorStop(1, "#3E2607");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Outer milled coin-reed ring
  ctx.strokeStyle = "rgba(255, 240, 194, 0.65)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(512, 512, 452, 0, Math.PI * 2);
  ctx.stroke();

  // Concentric engine-turned radial grooves
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(512 + Math.cos(a) * 190, 512 + Math.sin(a) * 190);
    ctx.lineTo(512 + Math.cos(a) * 442, 512 + Math.sin(a) * 442);
    ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 240, 194, 0.2)" : "rgba(48, 28, 6, 0.22)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Sculpted laurel & oak wreath arcs left & right
  ctx.fillStyle = "rgba(255, 238, 186, 0.62)";
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * 0.56 + i * 0.145;
      const lx = 512 + Math.sin(a) * 336 * side;
      const ly = 512 - Math.cos(a) * 336;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * (a - Math.PI * 0.5));
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 16, 0.34 * side, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  return canvasToDataTexture(canvas, { srgb: true, anisotropy: 4 });
}

function createGrosgrainRibbonTexture(): {
  map: THREE.DataTexture;
  bumpMap: THREE.DataTexture;
} {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.scale(0.5, 0.5);

  const b = document.createElement("canvas");
  b.width = 256;
  b.height = 256;
  const bCtx = b.getContext("2d")!;
  bCtx.scale(0.5, 0.5);

  // Terracotta military campaign ribbon with gold & obsidian honor stripes
  ctx.fillStyle = "#A93B16";
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#F5D282";
  ctx.fillRect(74, 0, 32, 512);
  ctx.fillRect(406, 0, 32, 512);
  ctx.fillStyle = "#181310";
  ctx.fillRect(224, 0, 64, 512);
  ctx.fillStyle = "#F5D282";
  ctx.fillRect(210, 0, 12, 512);
  ctx.fillRect(290, 0, 12, 512);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 512, 512);

  // Horizontal silk grosgrain ribbing
  for (let y = 0; y < 512; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.18)";
    ctx.fillRect(0, y, 512, 3);
    bCtx.fillStyle = y % 12 === 0 ? "#c8c8c8" : "#444444";
    bCtx.fillRect(0, y, 512, 3);
  }

  const map = canvasToDataTexture(c, { srgb: true, anisotropy: 4 });
  const bumpMap = canvasToDataTexture(b);
  return { map, bumpMap };
}

// Solo Museum Hero Sculpture for Chapter VI Beats 1-2 ("fought a war for his country" vs. "cleaned carpets for white folks"):
// Faceted 12-point Brass Military Campaign Star with raised 3D five-point honor star, 24 milled perimeter studs,
// draped pleated silk grosgrain ribbon, and turned fluted brass suspension bar.
export default function AllegoryMedallion() {
  const groupRef = useRef<THREE.Group>(null);
  const studsRef = useRef<THREE.InstancedMesh>(null);

  const {
    starBurstGeo,
    innerFiveStarGeo,
    wreathBezelGeo,
    medalDiscGeo,
    ribbonGeo,
    barClaspGeo,
    studGeo,
    goldMat,
    brassMat,
    medalFaceMat,
    ribbonMat,
    textures,
  } = useMemo(() => {
    const medalTex = createCampaignMedalTexture();
    const { map: ribbonMap, bumpMap: ribbonBump } = createGrosgrainRibbonTexture();

    // 1. Monumental 12-point faceted beveled military sunburst star
    const starShape = new THREE.Shape();
    for (let i = 0; i < 24; i++) {
      const r = i % 2 === 0 ? 0.78 : 0.57;
      const a = (i / 24) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();
    const sbGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.064,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 6,
    });
    sbGeo.translate(0, 0, -0.032);
    sbGeo.computeVertexNormals();

    // 2. Real 3D extruded beveled 5-pointed raised 24k gold honor star at center
    const fiveStar = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.31 : 0.128;
      const a = (i * Math.PI) / 5 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) fiveStar.moveTo(x, y);
      else fiveStar.lineTo(x, y);
    }
    fiveStar.closePath();
    const fsGeo = new THREE.ExtrudeGeometry(fiveStar, {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 5,
    });
    fsGeo.translate(0, 0, 0.036);
    fsGeo.computeVertexNormals();

    // 3. Turned 112-segment multi-stepped laurel wreath bezel
    const bezelProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.45, -0.03),
      new THREE.Vector2(0.45, 0.068),
      new THREE.Vector2(0.51, 0.092),
      new THREE.Vector2(0.58, 0.068),
      new THREE.Vector2(0.6, 0.0),
      new THREE.Vector2(0.55, -0.048),
      new THREE.Vector2(0.45, -0.03),
    ];
    const wGeo = new THREE.LatheGeometry(bezelProfile, 112);
    wGeo.rotateX(Math.PI / 2);

    // 4. Engraved bronze laurel relief center disc
    const dGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.072, 72);
    dGeo.rotateX(Math.PI / 2);

    // 5. Gently undulating 3D pleated silk campaign ribbon mesh
    const rGeo = new THREE.BoxGeometry(0.66, 1.05, 0.032, 24, 16, 1);
    const pos = rGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const pleat = Math.sin(vx * 24) * 0.012;
      const drape = Math.sin((vy + 0.525) * Math.PI) * 0.038;
      // Subtle military chevron taper near bottom attachment
      const tBottom = THREE.MathUtils.clamp((vy + 0.525) / 0.25, 0, 1);
      const widthScale = THREE.MathUtils.lerp(0.62, 1.0, tBottom);
      pos.setX(i, vx * widthScale);
      pos.setZ(i, vz + pleat + drape);
    }
    pos.needsUpdate = true;
    rGeo.computeVertexNormals();

    // 6. Fluted brass ribbon suspension bar clasp
    const clGeo = new THREE.BoxGeometry(0.82, 0.12, 0.09);

    // 7. Milled gold perimeter studs
    const stGeo = new THREE.SphereGeometry(0.022, 12, 12);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F8DA8C",
      emissive: "#845812",
      emissiveIntensity: 0.26,
      metalness: 0.96,
      roughness: 0.14,
    });

    const brMat = new THREE.MeshStandardMaterial({
      color: "#C48E34",
      emissive: "#5E3C08",
      emissiveIntensity: 0.2,
      metalness: 0.92,
      roughness: 0.24,
    });

    const mfMat = new THREE.MeshStandardMaterial({
      map: medalTex,
      emissive: "#7A5212",
      emissiveIntensity: 0.26,
      metalness: 0.84,
      roughness: 0.22,
    });

    const rbMat = new THREE.MeshStandardMaterial({
      map: ribbonMap,
      bumpMap: ribbonBump,
      bumpScale: 0.012,
      roughness: 0.58,
      metalness: 0.08,
    });

    return {
      starBurstGeo: sbGeo,
      innerFiveStarGeo: fsGeo,
      wreathBezelGeo: wGeo,
      medalDiscGeo: dGeo,
      ribbonGeo: rGeo,
      barClaspGeo: clGeo,
      studGeo: stGeo,
      goldMat: gMat,
      brassMat: brMat,
      medalFaceMat: mfMat,
      ribbonMat: rbMat,
      textures: [medalTex, ribbonMap, ribbonBump],
    };
  }, []);

  useEffect(() => {
    const mesh = studsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < STUD_COUNT; i++) {
      const a = (i / STUD_COUNT) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.082);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      starBurstGeo.dispose();
      innerFiveStarGeo.dispose();
      wreathBezelGeo.dispose();
      medalDiscGeo.dispose();
      ribbonGeo.dispose();
      barClaspGeo.dispose();
      studGeo.dispose();
      goldMat.dispose();
      brassMat.dispose();
      medalFaceMat.dispose();
      ribbonMat.dispose();
      textures.forEach((t) => t.dispose());
    };
  }, [
    starBurstGeo,
    innerFiveStarGeo,
    wreathBezelGeo,
    medalDiscGeo,
    ribbonGeo,
    barClaspGeo,
    studGeo,
    goldMat,
    brassMat,
    medalFaceMat,
    ribbonMat,
    textures,
  ]);

  useFrame((state) => {
    const u = smoothSlotProgress["ch6-medallion"];
    if (u <= 0.001 || u >= 0.999) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.set(0, -0.32 + Math.sin(t * 0.25) * 0.018, 0);
      groupRef.current.rotation.set(
        0.06,
        -0.32 + u * 0.68 + Math.sin(t * 0.16) * 0.03,
        Math.sin(t * 0.2) * 0.012
      );
    }
  });

  return (
    <group>
      <pointLight position={[0.4, 0.4, 2.0]} color="#FFE4AC" intensity={2.6} distance={6.0} />

      <group ref={groupRef}>
        <mesh geometry={starBurstGeo} material={brassMat} />
        <mesh geometry={wreathBezelGeo} material={goldMat} />
        <mesh geometry={medalDiscGeo} material={medalFaceMat} />
        <mesh geometry={innerFiveStarGeo} material={goldMat} />
        <instancedMesh
          ref={studsRef}
          args={[studGeo, goldMat, STUD_COUNT]}
          frustumCulled={false}
        />

        {/* Sculpted bail ring uniting medal to pleated silk ribbon */}
        <mesh position={[0, 0.78, 0]} material={goldMat}>
          <torusGeometry args={[0.105, 0.024, 18, 48]} />
        </mesh>

        {/* Draped pleated terracotta & gold silk campaign ribbon */}
        <mesh position={[0, 1.36, 0]} geometry={ribbonGeo} material={ribbonMat} />

        {/* Architectural top suspension bar clasp with turned end finials */}
        <mesh position={[0, 1.92, 0]} geometry={barClaspGeo} material={goldMat} />
        <mesh position={[-0.44, 1.92, 0]} material={goldMat}>
          <sphereGeometry args={[0.062, 18, 18]} />
        </mesh>
        <mesh position={[0.44, 1.92, 0]} material={goldMat}>
          <sphereGeometry args={[0.062, 18, 18]} />
        </mesh>
      </group>
    </group>
  );
}
