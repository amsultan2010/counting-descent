"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothSlotProgress } from "@/lib/scrollStore";

const MILGRAIN_PER_RING = 36;

function createSignetSealTexture(roman: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Rich obsidian enamel center with warm candlelit radial sheen
  const bg = ctx.createRadialGradient(480, 460, 40, 512, 512, 480);
  bg.addColorStop(0, "#2C2218");
  bg.addColorStop(0.68, "#14100C");
  bg.addColorStop(1, "#080605");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Fine concentric engine-turned gold borders
  ctx.strokeStyle = "rgba(246, 212, 130, 0.58)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(512, 512, 434, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(246, 212, 130, 0.3)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(512, 512, 396, 0, Math.PI * 2);
  ctx.stroke();

  // Radial sunburst guilloché tick marks
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 398 : 412;
    const r1 = 432;
    ctx.beginPath();
    ctx.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0);
    ctx.lineTo(512 + Math.cos(a) * r1, 512 + Math.sin(a) * r1);
    ctx.strokeStyle = major ? "rgba(255, 146, 62, 0.8)" : "rgba(246, 212, 130, 0.36)";
    ctx.lineWidth = major ? 5 : 2;
    ctx.stroke();
  }

  // Delicate laurel sprig arcs framing the numeral
  ctx.fillStyle = "rgba(246, 212, 130, 0.32)";
  for (let side = -1; side <= 1; side += 2) {
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * 0.7 + k * 0.14;
      const lx = 512 + Math.sin(a) * 320 * side;
      const ly = 512 - Math.cos(a) * 320;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * (a - Math.PI * 0.5));
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 9, 0.3 * side, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Embossed 24k serif generational numeral (I, II, III)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(255, 146, 62, 0.35)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#F8DC90";
  ctx.font = '500 340px "Playfair Display", Georgia, serif';
  ctx.fillText(roman, 512, 526);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBrushedGoldBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const shade = 114 + Math.round(Math.sin(y * 1.4) * 16);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 512, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.needsUpdate = true;
  return tex;
}

interface SingleSignetProps {
  goldMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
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
      dummy.position.set(Math.cos(a) * 0.162, 0.412, Math.sin(a) * 0.206);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* 112-segment heavy heirloom cathedral gold band */}
      <mesh geometry={bandGeo} material={goldMat} rotation={[Math.PI / 2, 0, 0]} />

      {/* Twin recessed burnished-brass side groove fillets */}
      <mesh position={[0, 0, 0.095]} material={brassMat}>
        <torusGeometry args={[0.382, 0.012, 16, 84]} />
      </mesh>
      <mesh position={[0, 0, -0.095]} material={brassMat}>
        <torusGeometry args={[0.382, 0.012, 16, 84]} />
      </mesh>

      {/* Sculpted fluted cathedral shoulders */}
      <mesh position={[0, 0.255, 0]} geometry={shoulderGeo} material={goldMat} />

      {/* Stepped beveled oval signet bezel crown */}
      <mesh
        position={[0, 0.365, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        geometry={bezelGeo}
        material={goldMat}
      />

      {/* Recessed obsidian enamel seal plate with engraved generational numeral */}
      <mesh position={[0, 0.408, 0]} geometry={inlayGeo} material={sealMat} />

      {/* 36 instanced 24k gold milgrain beads encircling the bezel */}
      <instancedMesh
        ref={milgrainRef}
        args={[beadGeo, goldMat, MILGRAIN_PER_RING]}
        frustumCulled={false}
      />
    </group>
  );
}

// Solo Museum Hero Sculpture for Chapter IV Beats 1-2 ("named after my father / who was named after his father"):
// Three monumental interlocking 24k Gold & Obsidian Signet Rings (I, II, III) floating cleanly in their own dark gallery space.
export default function LineageSignetRings() {
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);

  const {
    bandGeo,
    bezelGeo,
    shoulderGeo,
    inlayGeo,
    beadGeo,
    goldMat,
    brassMat,
    sealMat1,
    sealMat2,
    sealMat3,
    textures,
  } = useMemo(() => {
    const brushedBump = createBrushedGoldBumpTexture();
    const sealTex1 = createSignetSealTexture("I");
    const sealTex2 = createSignetSealTexture("II");
    const sealTex3 = createSignetSealTexture("III");

    // 1. 112-segment heavy comfort-fit cathedral signet band
    const bandProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.322, -0.104),
      new THREE.Vector2(0.344, -0.12),
      new THREE.Vector2(0.39, -0.112),
      new THREE.Vector2(0.414, -0.072),
      new THREE.Vector2(0.422, 0.0),
      new THREE.Vector2(0.414, 0.072),
      new THREE.Vector2(0.39, 0.112),
      new THREE.Vector2(0.344, 0.12),
      new THREE.Vector2(0.322, 0.104),
      new THREE.Vector2(0.312, 0.0),
      new THREE.Vector2(0.322, -0.104),
    ];
    const bGeo = new THREE.LatheGeometry(bandProfile, 112);
    bGeo.computeVertexNormals();

    // 2. Stepped beveled oval signet bezel crown
    const ovalShape = new THREE.Shape();
    ovalShape.absellipse(0, 0, 0.184, 0.232, 0, Math.PI * 2, false, 0);
    const bzGeo = new THREE.ExtrudeGeometry(ovalShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 6,
      curveSegments: 56,
    });
    bzGeo.translate(0, 0, -0.024);
    bzGeo.computeVertexNormals();

    // 3. Sculpted tapered cathedral shoulder bridge
    const shoulderShape = new THREE.Shape();
    shoulderShape.moveTo(-0.275, -0.025);
    shoulderShape.quadraticCurveTo(-0.19, 0.13, -0.15, 0.13);
    shoulderShape.lineTo(0.15, 0.13);
    shoulderShape.quadraticCurveTo(0.19, 0.13, 0.275, -0.025);
    shoulderShape.lineTo(0.19, -0.045);
    shoulderShape.lineTo(-0.19, -0.045);
    shoulderShape.closePath();
    const shGeo = new THREE.ExtrudeGeometry(shoulderShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 5,
    });
    shGeo.translate(0, 0, -0.12);
    shGeo.computeVertexNormals();

    // 4. Recessed oval obsidian seal inlay disc
    const inGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.022, 64);
    inGeo.scale(1.0, 1.0, 1.28);

    // 5. Milgrain gold bead
    const bdGeo = new THREE.SphereGeometry(0.0115, 14, 14);

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F7D88A",
      emissive: "#7A5210",
      emissiveIntensity: 0.24,
      metalness: 0.96,
      roughness: 0.14,
      bumpMap: brushedBump,
      bumpScale: 0.0035,
    });

    const brMat = new THREE.MeshStandardMaterial({
      color: "#B9842E",
      metalness: 0.9,
      roughness: 0.26,
    });

    const makeSealMat = (tex: THREE.CanvasTexture) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        emissive: "#4A2E08",
        emissiveIntensity: 0.2,
        metalness: 0.52,
        roughness: 0.22,
      });

    return {
      bandGeo: bGeo,
      bezelGeo: bzGeo,
      shoulderGeo: shGeo,
      inlayGeo: inGeo,
      beadGeo: bdGeo,
      goldMat: gMat,
      brassMat: brMat,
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
      goldMat.dispose();
      brassMat.dispose();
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
    goldMat,
    brassMat,
    sealMat1,
    sealMat2,
    sealMat3,
    textures,
  ]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const u = smoothSlotProgress["ch4-signets"];
    // Slowly turns 1:1 with scroll across Opener & Tech 1; Ring III gently strains upward near the handoff
    const strain = THREE.MathUtils.smoothstep(u, 0.45, 0.82);

    if (ring1Ref.current) {
      ring1Ref.current.position.set(-0.04, -0.58 + Math.sin(t * 0.26) * 0.015, 0);
      ring1Ref.current.rotation.set(0.36, -0.3 + u * 0.95 + t * 0.03, 0.14);
    }
    if (ring2Ref.current) {
      ring2Ref.current.position.set(0.05, 0.0 + Math.sin(t * 0.26 + 1.1) * 0.015, 0.04);
      ring2Ref.current.rotation.set(0.26, 0.85 - u * 0.8 - t * 0.03, 0.82);
    }
    if (ring3Ref.current) {
      ring3Ref.current.position.set(
        -0.02 + strain * 0.14,
        0.58 + strain * 0.22 + Math.sin(t * 0.26 + 2.2) * 0.015,
        0.02
      );
      ring3Ref.current.rotation.set(0.38 - strain * 0.12, -0.22 + u * 1.05 + t * 0.035, -0.14);
    }
  });

  return (
    <group>
      <pointLight position={[0.4, 0.6, 1.8]} color="#FFE2A4" intensity={2.2} distance={5.5} />

      <group ref={ring1Ref}>
        <SingleSignetRing
          goldMat={goldMat}
          brassMat={brassMat}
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
          goldMat={goldMat}
          brassMat={brassMat}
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
          goldMat={goldMat}
          brassMat={brassMat}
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
