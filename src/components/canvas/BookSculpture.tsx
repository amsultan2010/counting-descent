"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

function createCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext("2d")!;

  // Matte charcoal-black cloth base (lifted slightly so silhouette separates cleanly from #050505 void)
  ctx.fillStyle = "#161412";
  ctx.fillRect(0, 0, 1024, 1536);

  // Subtle radial vignette
  const grad = ctx.createRadialGradient(512, 680, 120, 512, 768, 920);
  grad.addColorStop(0, "rgba(48, 40, 30, 0.55)");
  grad.addColorStop(1, "rgba(12, 11, 10, 0.92)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1536);

  // Subtle burnished-gold outer cover frame for crisp edge contrast
  ctx.strokeStyle = "rgba(212, 168, 83, 0.42)";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 988, 1500);

  // Subtle woven linen cloth grain
  ctx.fillStyle = "rgba(244, 239, 230, 0.025)";
  for (let y = 0; y < 1536; y += 6) {
    ctx.fillRect(0, y, 1024, 1);
  }
  ctx.fillStyle = "rgba(212, 168, 83, 0.018)";
  for (let x = 0; x < 1024; x += 8) {
    ctx.fillRect(x, 0, 1, 1536);
  }

  // Architectural vertical burnished-gold and burnt-orange margin bars
  ctx.fillStyle = "#9E7830";
  ctx.fillRect(86, 120, 3, 1296);
  ctx.fillStyle = "rgba(212, 168, 83, 0.35)";
  ctx.fillRect(102, 180, 1.5, 1176);

  ctx.fillStyle = "#E86A17";
  ctx.fillRect(935, 120, 3, 1296);
  ctx.fillStyle = "rgba(232, 106, 23, 0.35)";
  ctx.fillRect(920, 180, 1.5, 1176);

  // Subtle horizontal architectural hairlines top & bottom
  ctx.fillStyle = "rgba(212, 168, 83, 0.45)";
  ctx.fillRect(140, 148, 744, 2);
  ctx.fillRect(140, 1386, 744, 2);

  // Centered editorial serif title: COUNTING DESCENT
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#F4EFE6";
  ctx.font = '500 108px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("COUNTING", 512, 540);

  ctx.fillStyle = "#D4A853";
  ctx.font = 'italic 500 116px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("DESCENT", 512, 668);

  // Thin burnt-orange horizontal rule
  ctx.fillStyle = "#E86A17";
  ctx.fillRect(432, 772, 160, 4);

  // Author name in spaced uppercase serif
  ctx.fillStyle = "#F4EFE6";
  ctx.font = '500 42px "Cormorant Garamond", Georgia, serif';
  const author = "C L I N T   S M I T H";
  ctx.fillText(author, 512, 862);

  // Quiet monograph mark at bottom
  ctx.fillStyle = "rgba(212, 168, 83, 0.6)";
  ctx.font = 'italic 400 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("poems", 512, 1315);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createSpineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 1536;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0C0B0A";
  ctx.fillRect(0, 0, 256, 1536);

  // Gold foil trim bands
  ctx.fillStyle = "#D4A853";
  ctx.fillRect(28, 148, 200, 3);
  ctx.fillRect(28, 1386, 200, 3);

  // Vertical gold-foil spine lettering
  ctx.save();
  ctx.translate(128, 768);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#D4A853";
  ctx.font = '500 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("COUNTING DESCENT   ·   CLINT SMITH", 0, 0);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createPageEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#EAE2D3";
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 4) {
    const shade = x % 8 === 0 ? "rgba(60, 48, 34, 0.14)" : "rgba(60, 48, 34, 0.06)";
    ctx.fillStyle = shade;
    ctx.fillRect(x, 0, 1.5, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export default function BookSculpture() {
  const rootRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);

  const width = 2.2;
  const height = 3.3;
  const depth = 0.38;
  const boardThickness = 0.045;

  const { coverTex, spineTex, pageTex, materials } = useMemo(() => {
    const cTex = createCoverTexture();
    const sTex = createSpineTexture();
    const pTex = createPageEdgeTexture();

    const frontMat = new THREE.MeshStandardMaterial({
      map: cTex,
      roughness: 0.65,
      metalness: 0.35,
      transparent: true,
      opacity: 1,
    });

    const boardMat = new THREE.MeshStandardMaterial({
      color: "#11100E",
      roughness: 0.72,
      metalness: 0.25,
      transparent: true,
      opacity: 1,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: sTex,
      roughness: 0.58,
      metalness: 0.42,
      transparent: true,
      opacity: 1,
    });

    const pageMat = new THREE.MeshStandardMaterial({
      map: pTex,
      color: "#EAE2D3",
      roughness: 0.88,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    });

    const goldEdgeMat = new THREE.MeshStandardMaterial({
      color: "#D4A853",
      roughness: 0.32,
      metalness: 0.85,
      transparent: true,
      opacity: 1,
    });

    return {
      coverTex: cTex,
      spineTex: sTex,
      pageTex: pTex,
      materials: { frontMat, boardMat, spineMat, pageMat, goldEdgeMat },
    };
  }, []);

  useEffect(() => {
    return () => {
      coverTex.dispose();
      spineTex.dispose();
      pageTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [coverTex, spineTex, pageTex, materials]);

  useFrame((state) => {
    const group = rootRef.current;
    if (!group) return;

    const s1 = THREE.MathUtils.clamp(scrollStore.s1, 0, 1);
    const t = state.clock.getElapsedTime();

    // Hide completely once Chapter 1 has scrolled past
    const visibility = 1 - THREE.MathUtils.smoothstep(s1, 0.72, 1.0);
    group.visible = visibility > 0.005;
    if (!group.visible) return;

    // Gentle floating levitation at rest + dramatic 360-degree turn on scroll
    const floatY = Math.sin(t * 1.1) * 0.08 * (1 - s1 * 0.6);
    const targetX = THREE.MathUtils.lerp(1.55, 0.2, s1);
    const targetY = THREE.MathUtils.lerp(0.05, 0.42, s1) + floatY;
    const targetZ = THREE.MathUtils.lerp(0, 0.75, Math.sin(s1 * Math.PI));

    group.position.set(targetX, targetY, targetZ);

    const rotX = THREE.MathUtils.lerp(0.14, 0.28, s1) + Math.cos(t * 0.7) * 0.02;
    const rotY = -0.48 + s1 * Math.PI * 2;
    const rotZ = THREE.MathUtils.lerp(0.04, -0.08, s1);
    group.rotation.set(rotX, rotY, rotZ);

    const scale = THREE.MathUtils.lerp(1, 0.82, THREE.MathUtils.smoothstep(s1, 0.65, 1));
    group.scale.setScalar(scale);

    // Slightly hinge front cover open mid-scroll
    if (frontCoverPivotRef.current) {
      const openAngle = Math.sin(THREE.MathUtils.clamp(s1 * 1.25, 0, 1) * Math.PI) * 0.32;
      frontCoverPivotRef.current.rotation.y = -openAngle;
    }

    // Smooth opacity fade out into Chapter 2
    materials.frontMat.opacity = visibility;
    materials.boardMat.opacity = visibility;
    materials.spineMat.opacity = visibility;
    materials.pageMat.opacity = visibility;
    materials.goldEdgeMat.opacity = visibility;
  });

  const frontMaterials = useMemo(
    () => [
      materials.boardMat, // right
      materials.boardMat, // left
      materials.boardMat, // top
      materials.boardMat, // bottom
      materials.frontMat, // front (+z)
      materials.boardMat, // back (-z)
    ],
    [materials]
  );

  return (
    <group ref={rootRef} position={[1.55, 0.05, 0]} rotation={[0.14, -0.48, 0.04]}>
      {/* Front cover board hinged along the spine edge */}
      <group ref={frontCoverPivotRef} position={[-width / 2, 0, depth / 2 - boardThickness / 2]}>
        <mesh position={[width / 2, 0, 0]} material={frontMaterials}>
          <boxGeometry args={[width, height, boardThickness]} />
        </mesh>
      </group>

      {/* Back cover board */}
      <mesh position={[0, 0, -depth / 2 + boardThickness / 2]} material={materials.boardMat}>
        <boxGeometry args={[width, height, boardThickness]} />
      </mesh>

      {/* Curved hardcover spine */}
      <mesh
        position={[-width / 2, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        material={materials.spineMat}
      >
        <cylinderGeometry args={[depth / 2, depth / 2, height, 24, 1, false, -Math.PI / 2, Math.PI]} />
      </mesh>

      {/* Recessed cream-white page block */}
      <mesh position={[0.02, 0, 0]} material={materials.pageMat}>
        <boxGeometry args={[width - 0.12, height - 0.12, depth - boardThickness * 2 - 0.01]} />
      </mesh>

      {/* Subtle gold head-band and tail-band on spine */}
      <mesh position={[-width / 2 + 0.02, height / 2 - 0.055, 0]} material={materials.goldEdgeMat}>
        <boxGeometry args={[0.06, 0.025, depth - boardThickness * 2.2]} />
      </mesh>
      <mesh position={[-width / 2 + 0.02, -height / 2 + 0.055, 0]} material={materials.goldEdgeMat}>
        <boxGeometry args={[0.06, 0.025, depth - boardThickness * 2.2]} />
      </mesh>
    </group>
  );
}
