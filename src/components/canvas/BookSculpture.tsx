"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

function paintCoverCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;

  // Warm archival alabaster-ivory linen base so the hardcover pops vividly off #050505
  ctx.fillStyle = "#EDE3D2";
  ctx.fillRect(0, 0, W, H);

  // Subtle woven bookcloth linen texture
  ctx.fillStyle = "rgba(64, 48, 30, 0.045)";
  for (let y = 0; y < H; y += 6) {
    ctx.fillRect(0, y, W, 1.5);
  }
  ctx.fillStyle = "rgba(255, 252, 245, 0.06)";
  for (let x = 0; x < W; x += 8) {
    ctx.fillRect(x, 0, 1.5, H);
  }

  // Soft edge shading on ivory cloth
  const outerGrad = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.15, W * 0.5, H * 0.5, W * 0.85);
  outerGrad.addColorStop(0, "rgba(255, 250, 240, 0.2)");
  outerGrad.addColorStop(1, "rgba(110, 86, 56, 0.22)");
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, W, H);

  // Outer double gold-and-ember architectural fillet border
  ctx.strokeStyle = "#C6953B";
  ctx.lineWidth = 6;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.strokeStyle = "#E86A17";
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 76, W - 152, H - 152);

  // Deep obsidian-velvet inlaid center plaque for dramatic museum contrast
  const insetX = 128;
  const insetY = 176;
  const insetW = W - insetX * 2;
  const insetH = H - insetY * 2;

  ctx.fillStyle = "#110F0E";
  ctx.fillRect(insetX, insetY, insetW, insetH);

  // Subtle warm radial glow inside the obsidian plaque
  const plaqueGrad = ctx.createRadialGradient(
    W * 0.5,
    H * 0.44,
    40,
    W * 0.5,
    H * 0.48,
    insetW * 0.72
  );
  plaqueGrad.addColorStop(0, "rgba(212, 168, 83, 0.16)");
  plaqueGrad.addColorStop(1, "rgba(10, 9, 8, 0)");
  ctx.fillStyle = plaqueGrad;
  ctx.fillRect(insetX, insetY, insetW, insetH);

  // Burnished gold frame around the inset plaque
  ctx.strokeStyle = "#E2B85E";
  ctx.lineWidth = 5;
  ctx.strokeRect(insetX, insetY, insetW, insetH);

  // Vertical gold and orange architectural accent lines inside plaque
  ctx.fillStyle = "rgba(226, 184, 94, 0.55)";
  ctx.fillRect(insetX + 36, insetY + 44, 2.5, insetH - 88);
  ctx.fillStyle = "rgba(232, 106, 23, 0.65)";
  ctx.fillRect(insetX + insetW - 38.5, insetY + 44, 2.5, insetH - 88);

  // Crisp Playfair Display typography
  const fontFamily = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-playfair")
    .trim() || '"Playfair Display", Georgia, serif';

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 132px ${fontFamily}, Georgia, serif`;
  ctx.fillText("COUNTING", W * 0.5, H * 0.37);

  ctx.fillStyle = "#E8BF68";
  ctx.font = `italic 600 144px ${fontFamily}, Georgia, serif`;
  ctx.fillText("DESCENT", W * 0.5, H * 0.46);

  // Bright burnt-orange rule
  ctx.fillStyle = "#FF7F2A";
  ctx.fillRect(W * 0.5 - 110, H * 0.535, 220, 6);

  // High-contrast author name
  ctx.fillStyle = "#FAF6EE";
  ctx.font = `600 54px ${fontFamily}, Georgia, serif`;
  ctx.fillText("C L I N T   S M I T H", W * 0.5, H * 0.605);

  // Quiet monograph word at bottom of plaque
  ctx.fillStyle = "#D4A853";
  ctx.font = `italic 500 40px ${fontFamily}, Georgia, serif`;
  ctx.fillText("poems", W * 0.5, H * 0.805);
}

function paintSpineCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;

  // Deep charcoal-espresso leather spine with gleaming gold foil
  ctx.fillStyle = "#161311";
  ctx.fillRect(0, 0, W, H);

  // Gold foil bands
  ctx.fillStyle = "#E2B85E";
  ctx.fillRect(20, 176, W - 40, 8);
  ctx.fillRect(20, H - 184, W - 40, 8);
  ctx.fillStyle = "#E86A17";
  ctx.fillRect(20, 198, W - 40, 4);
  ctx.fillRect(20, H - 202, W - 40, 4);

  const fontFamily = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-playfair")
    .trim() || '"Playfair Display", Georgia, serif';

  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#F0C975";
  ctx.font = `600 52px ${fontFamily}, Georgia, serif`;
  ctx.fillText("COUNTING DESCENT   ·   CLINT SMITH", 0, 0);
  ctx.restore();
}

function createGildedPageTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Gilded warm gold-cream page edges
  ctx.fillStyle = "#E8D7B4";
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? "rgba(120, 84, 30, 0.2)" : "rgba(255, 248, 232, 0.25)";
    ctx.fillRect(x, 0, 1.5, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export default function BookSculpture() {
  const rootRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);

  const width = 2.3;
  const height = 3.45;
  const depth = 0.42;
  const boardThickness = 0.052;

  const { coverCanvas, spineCanvas, coverTex, spineTex, pageTex, ribbonGeo, materials } =
    useMemo(() => {
      const cCanvas = document.createElement("canvas");
      cCanvas.width = 1400;
      cCanvas.height = 2100;
      paintCoverCanvas(cCanvas);

      const sCanvas = document.createElement("canvas");
      sCanvas.width = 320;
      sCanvas.height = 2100;
      paintSpineCanvas(sCanvas);

      const cTex = new THREE.CanvasTexture(cCanvas);
      cTex.anisotropy = 8;
      cTex.colorSpace = THREE.SRGBColorSpace;

      const sTex = new THREE.CanvasTexture(sCanvas);
      sTex.anisotropy = 8;
      sTex.colorSpace = THREE.SRGBColorSpace;

      const pTex = createGildedPageTexture();

      // Flowing burnt-orange silk bookmark ribbon emerging from bottom of book
      const ribbonCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.18, -height / 2 + 0.2, 0.02),
        new THREE.Vector3(0.24, -height / 2 - 0.18, 0.08),
        new THREE.Vector3(0.36, -height / 2 - 0.44, 0.02),
        new THREE.Vector3(0.29, -height / 2 - 0.68, -0.05),
      ]);
      const rGeo = new THREE.TubeGeometry(ribbonCurve, 24, 0.024, 8, false);
      rGeo.scale(1.6, 1, 0.32);

      const frontMat = new THREE.MeshStandardMaterial({
        map: cTex,
        roughness: 0.48,
        metalness: 0.22,
        transparent: true,
        opacity: 1,
      });

      const ivoryBoardMat = new THREE.MeshStandardMaterial({
        color: "#E5DAC7",
        roughness: 0.55,
        metalness: 0.12,
        transparent: true,
        opacity: 1,
      });

      const spineMat = new THREE.MeshStandardMaterial({
        map: sTex,
        roughness: 0.44,
        metalness: 0.38,
        transparent: true,
        opacity: 1,
      });

      const pageMat = new THREE.MeshStandardMaterial({
        map: pTex,
        color: "#F3E3C0",
        roughness: 0.42,
        metalness: 0.52,
        transparent: true,
        opacity: 1,
      });

      const goldFoilMat = new THREE.MeshStandardMaterial({
        color: "#E8BF68",
        roughness: 0.2,
        metalness: 0.92,
        transparent: true,
        opacity: 1,
      });

      const ribbonMat = new THREE.MeshStandardMaterial({
        color: "#E86A17",
        emissive: "#B84708",
        emissiveIntensity: 0.35,
        roughness: 0.42,
        metalness: 0.15,
        transparent: true,
        opacity: 1,
      });

      return {
        coverCanvas: cCanvas,
        spineCanvas: sCanvas,
        coverTex: cTex,
        spineTex: sTex,
        pageTex: pTex,
        ribbonGeo: rGeo,
        materials: {
          frontMat,
          ivoryBoardMat,
          spineMat,
          pageMat,
          goldFoilMat,
          ribbonMat,
        },
      };
    }, [height]);

  // Repaint cover and spine once Playfair Display font finishes loading
  useEffect(() => {
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!active) return;
        paintCoverCanvas(coverCanvas);
        paintSpineCanvas(spineCanvas);
        coverTex.needsUpdate = true;
        spineTex.needsUpdate = true;
      });
    }
    return () => {
      active = false;
    };
  }, [coverCanvas, spineCanvas, coverTex, spineTex]);

  useEffect(() => {
    return () => {
      coverTex.dispose();
      spineTex.dispose();
      pageTex.dispose();
      ribbonGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [coverTex, spineTex, pageTex, ribbonGeo, materials]);

  useFrame((state) => {
    const group = rootRef.current;
    if (!group) return;

    const s1 = THREE.MathUtils.clamp(scrollStore.s1, 0, 1);
    const t = state.clock.getElapsedTime();

    const visibility = 1 - THREE.MathUtils.smoothstep(s1, 0.72, 1.0);
    group.visible = visibility > 0.005;
    if (!group.visible) return;

    const floatY = Math.sin(t * 1.1) * 0.08 * (1 - s1 * 0.6);
    const targetX = THREE.MathUtils.lerp(1.65, 0.2, s1);
    const targetY = THREE.MathUtils.lerp(0.06, 0.42, s1) + floatY;
    const targetZ = THREE.MathUtils.lerp(0.15, 0.8, Math.sin(s1 * Math.PI));

    group.position.set(targetX, targetY, targetZ);

    const rotX = THREE.MathUtils.lerp(0.12, 0.26, s1) + Math.cos(t * 0.7) * 0.02;
    const rotY = -0.44 + s1 * Math.PI * 2;
    const rotZ = THREE.MathUtils.lerp(0.03, -0.07, s1);
    group.rotation.set(rotX, rotY, rotZ);

    const scale = THREE.MathUtils.lerp(1, 0.82, THREE.MathUtils.smoothstep(s1, 0.65, 1));
    group.scale.setScalar(scale);

    if (frontCoverPivotRef.current) {
      const openAngle = Math.sin(THREE.MathUtils.clamp(s1 * 1.25, 0, 1) * Math.PI) * 0.34;
      frontCoverPivotRef.current.rotation.y = -openAngle;
    }

    materials.frontMat.opacity = visibility;
    materials.ivoryBoardMat.opacity = visibility;
    materials.spineMat.opacity = visibility;
    materials.pageMat.opacity = visibility;
    materials.goldFoilMat.opacity = visibility;
    materials.ribbonMat.opacity = visibility;
  });

  const frontMaterials = useMemo(
    () => [
      materials.goldFoilMat,
      materials.ivoryBoardMat,
      materials.goldFoilMat,
      materials.goldFoilMat,
      materials.frontMat,
      materials.ivoryBoardMat,
    ],
    [materials]
  );

  // Raised spine ribs (classic collector's hardcover hubs)
  const spineRibY = [-1.15, -0.58, 0, 0.58, 1.15];

  return (
    <group ref={rootRef} position={[1.65, 0.06, 0.15]} rotation={[0.12, -0.44, 0.03]}>
      {/* Front cover board hinged along the spine edge */}
      <group ref={frontCoverPivotRef} position={[-width / 2, 0, depth / 2 - boardThickness / 2]}>
        <mesh position={[width / 2, 0, 0]} material={frontMaterials}>
          <boxGeometry args={[width, height, boardThickness]} />
        </mesh>

        {/* Sculpted 3D gold corner brackets on the front cover */}
        {[
          [width - 0.12, height / 2 - 0.12],
          [width - 0.12, -height / 2 + 0.12],
        ].map(([cx, cy], idx) => (
          <mesh
            key={idx}
            position={[cx, cy, boardThickness / 2 + 0.008]}
            material={materials.goldFoilMat}
          >
            <boxGeometry args={[0.16, 0.16, 0.014]} />
          </mesh>
        ))}
      </group>

      {/* Back cover board */}
      <mesh position={[0, 0, -depth / 2 + boardThickness / 2]} material={materials.ivoryBoardMat}>
        <boxGeometry args={[width, height, boardThickness]} />
      </mesh>

      {/* Curved charcoal-leather hardcover spine */}
      <mesh
        position={[-width / 2, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        material={materials.spineMat}
      >
        <cylinderGeometry
          args={[depth / 2, depth / 2, height, 32, 1, false, -Math.PI / 2, Math.PI]}
        />
      </mesh>

      {/* Raised 3D gold-trimmed spine hubs */}
      {spineRibY.map((ry, i) => (
        <mesh
          key={i}
          position={[-width / 2, ry, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          material={materials.goldFoilMat}
        >
          <cylinderGeometry
            args={[depth / 2 + 0.012, depth / 2 + 0.012, 0.028, 24, 1, false, -Math.PI / 2, Math.PI]}
          />
        </mesh>
      ))}

      {/* Gilded cream-gold page block */}
      <mesh position={[0.02, 0, 0]} material={materials.pageMat}>
        <boxGeometry args={[width - 0.1, height - 0.1, depth - boardThickness * 2 - 0.01]} />
      </mesh>

      {/* Flowing burnt-orange silk bookmark ribbon */}
      <mesh geometry={ribbonGeo} material={materials.ribbonMat} />
    </group>
  );
}
