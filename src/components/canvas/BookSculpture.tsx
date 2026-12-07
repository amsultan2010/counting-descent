"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

const FLIP_PAGE_COUNT = 6;
const PAGE_SEGMENTS_X = 24;

function createTerracottaSpineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 1536;
  const ctx = canvas.getContext("2d")!;

  // Matches the real Counting Descent terracotta-orange cover
  ctx.fillStyle = "#C35430";
  ctx.fillRect(0, 0, 256, 1536);

  // Subtle paper-cloth texture
  ctx.fillStyle = "rgba(30, 12, 6, 0.08)";
  for (let y = 0; y < 1536; y += 6) {
    ctx.fillRect(0, y, 256, 1.5);
  }

  // Crisp gold/cream trim bands
  ctx.fillStyle = "#F5E7CE";
  ctx.fillRect(24, 140, 208, 4);
  ctx.fillRect(24, 1392, 208, 4);

  ctx.save();
  ctx.translate(128, 768);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FAF3E6";
  ctx.font = '600 44px "Playfair Display", Georgia, serif';
  ctx.fillText("COUNTING DESCENT   ·   CLINT SMITH", 0, 0);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createPrintedPageTexture(variant: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1152;
  const ctx = canvas.getContext("2d")!;

  // Warm archival cream paper
  ctx.fillStyle = "#EFE5D2";
  ctx.fillRect(0, 0, 768, 1152);

  // Subtle spine gutter shadow on left edge
  const gutter = ctx.createLinearGradient(0, 0, 110, 0);
  gutter.addColorStop(0, "rgba(42, 26, 14, 0.34)");
  gutter.addColorStop(0.5, "rgba(42, 26, 14, 0.08)");
  gutter.addColorStop(1, "rgba(42, 26, 14, 0)");
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, 110, 1152);

  // Subtle outer edge vignette
  const edge = ctx.createLinearGradient(700, 0, 768, 0);
  edge.addColorStop(0, "rgba(60, 42, 22, 0)");
  edge.addColorStop(1, "rgba(60, 42, 22, 0.14)");
  ctx.fillStyle = edge;
  ctx.fillRect(700, 0, 68, 1152);

  // Delicate archival ink stanza lines so turning pages look genuinely literary
  ctx.fillStyle = "rgba(38, 28, 20, 0.16)";
  const startY = 210 + (variant % 3) * 35;
  for (let row = 0; row < 16; row++) {
    if (row % 3 === 2) continue;
    const lineW = 240 + ((row * 97 + variant * 53) % 240);
    ctx.fillRect(145, startY + row * 42, lineW, 4);
  }

  // Subtle page folio number at bottom
  ctx.fillStyle = "rgba(70, 48, 28, 0.28)";
  ctx.font = 'italic 24px "Playfair Display", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillText(String(22 + variant * 3), 384, 1060);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createPageEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#E8DCC5";
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? "rgba(75, 52, 28, 0.16)" : "rgba(255, 250, 240, 0.2)";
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
  const pageMeshRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Load the real Counting Descent cover image
  const coverTex = useLoader(THREE.TextureLoader, "/images/counting-descent-cover.jpg");

  useMemo(() => {
    coverTex.colorSpace = THREE.SRGBColorSpace;
    coverTex.anisotropy = 8;
    coverTex.needsUpdate = true;
  }, [coverTex]);

  const width = 2.35;
  const height = 3.55;
  const depth = 0.36;
  const boardThickness = 0.042;
  const pageW = width - 0.12;
  const pageH = height - 0.12;

  const {
    spineTex,
    pageEdgeTex,
    pageTextures,
    pageGeometries,
    materials,
  } = useMemo(() => {
    const sTex = createTerracottaSpineTexture();
    const pEdgeTex = createPageEdgeTexture();
    const pTexList = Array.from({ length: FLIP_PAGE_COUNT }, (_, i) =>
      createPrintedPageTexture(i)
    );

    // Build 6 deformable PlaneGeometries pivoted cleanly along their left spine edge (x: 0 -> pageW)
    const pGeos = Array.from({ length: FLIP_PAGE_COUNT }, () => {
      const geo = new THREE.PlaneGeometry(pageW, pageH, PAGE_SEGMENTS_X, 1);
      geo.translate(pageW / 2, 0, 0);
      return geo;
    });

    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.45,
      metalness: 0.08,
    });

    const terracottaMat = new THREE.MeshStandardMaterial({
      color: "#C35430",
      roughness: 0.54,
      metalness: 0.08,
    });

    const innerEndpaperMat = new THREE.MeshStandardMaterial({
      color: "#221712",
      roughness: 0.72,
      metalness: 0.05,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: sTex,
      roughness: 0.5,
      metalness: 0.12,
    });

    const pageBlockMat = new THREE.MeshStandardMaterial({
      map: pEdgeTex,
      color: "#EFE5D2",
      roughness: 0.85,
      metalness: 0.02,
    });

    const flipPageMats = pTexList.map(
      (tex) =>
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.82,
          metalness: 0.02,
          side: THREE.DoubleSide,
        })
    );

    return {
      spineTex: sTex,
      pageEdgeTex: pEdgeTex,
      pageTextures: pTexList,
      pageGeometries: pGeos,
      materials: {
        frontCoverMat,
        terracottaMat,
        innerEndpaperMat,
        spineMat,
        pageBlockMat,
        flipPageMats,
      },
    };
  }, [coverTex, pageW, pageH]);

  useEffect(() => {
    return () => {
      spineTex.dispose();
      pageEdgeTex.dispose();
      pageTextures.forEach((t) => t.dispose());
      pageGeometries.forEach((g) => g.dispose());
      materials.frontCoverMat.dispose();
      materials.terracottaMat.dispose();
      materials.innerEndpaperMat.dispose();
      materials.spineMat.dispose();
      materials.pageBlockMat.dispose();
      materials.flipPageMats.forEach((m) => m.dispose());
    };
  }, [spineTex, pageEdgeTex, pageTextures, pageGeometries, materials]);

  const frontMaterials = useMemo(
    () => [
      materials.terracottaMat, // right
      materials.terracottaMat, // left
      materials.terracottaMat, // top
      materials.terracottaMat, // bottom
      materials.frontCoverMat, // front (+z)
      materials.innerEndpaperMat, // inside front cover (-z)
    ],
    [materials]
  );

  useFrame((state) => {
    const group = rootRef.current;
    if (!group) return;

    const t = state.clock.getElapsedTime();
    const s1 = THREE.MathUtils.clamp(scrollStore.s1, 0, 1);
    const s2 = THREE.MathUtils.clamp(scrollStore.s2, 0, 1);
    const s3 = THREE.MathUtils.clamp(scrollStore.s3, 0, 1);
    const s4 = THREE.MathUtils.clamp(scrollStore.s4, 0, 1);
    const s7 = THREE.MathUtils.clamp(scrollStore.s7, 0, 1);

    // Book is active across Chapters I, II, III (and exits smoothly as Chapter IV enters),
    // then quietly returns in the distance in Chapter VII as a full-circle close!
    const exitBook = THREE.MathUtils.smoothstep(s3, 0.78, 1.0);
    const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.14);
    const bookExitTotal = Math.max(exitBook, enter4);
    const return7 = THREE.MathUtils.smoothstep(s7, 0.25, 0.85);

    const active = bookExitTotal < 0.99 || return7 > 0.02;
    group.visible = active;
    if (!active) return;

    // 1. Opening progress: opens wide in second half of Chapter I, stays open through II & III, closes at end of III
    const openIn = THREE.MathUtils.smoothstep(s1, 0.42, 0.95);
    const closeOut = THREE.MathUtils.smoothstep(s3, 0.72, 0.96);
    const openAmount = openIn * (1 - closeOut) * (1 - return7);

    // 2. Position & Rotation choreography
    let px = 1.7;
    let py = 0.04 + Math.sin(t * 1.05) * 0.07;
    let pz = 0.25;
    let rx = 0.1 + Math.cos(t * 0.65) * 0.02;
    let ry = -0.42;
    let rz = 0.03;
    let sc = 1.05;

    if (return7 > 0.02 && bookExitTotal >= 0.98) {
      // Quiet poetic return in Chapter VII
      px = THREE.MathUtils.lerp(2.6, 1.9, return7);
      py = THREE.MathUtils.lerp(-2.2, -0.35, return7) + Math.sin(t * 0.9) * 0.06;
      pz = THREE.MathUtils.lerp(-2.5, -0.6, return7);
      rx = 0.14;
      ry = -0.52 + t * 0.12;
      rz = -0.04;
      sc = THREE.MathUtils.lerp(0.55, 0.88, return7);
    } else {
      // Chapter I: Spin 360 degrees while gliding to center, then dive INTO the open book
      const spinPhase = THREE.MathUtils.smoothstep(s1, 0.0, 0.55);
      const divePhase = THREE.MathUtils.smoothstep(s1, 0.4, 1.0);

      // When open, shift book right by half-width so the SPINE sits centered at x=0!
      px = THREE.MathUtils.lerp(1.7, width * 0.5, divePhase);
      py = THREE.MathUtils.lerp(0.04 + Math.sin(t * 1.05) * 0.07, -0.08, divePhase);
      pz = THREE.MathUtils.lerp(0.25, 2.35, divePhase);

      rx = THREE.MathUtils.lerp(0.1, 0.06 + Math.sin(t * 0.5) * 0.015, divePhase);
      ry = -0.42 + spinPhase * (Math.PI * 2 + 0.42);
      rz = THREE.MathUtils.lerp(0.03, 0.0, divePhase);
      sc = THREE.MathUtils.lerp(1.05, 1.38, divePhase);

      // Subtle living parallax tilt while inside Chapters II & III
      if (divePhase > 0.95 && closeOut < 0.01) {
        ry = Math.sin(t * 0.35) * 0.04;
        rx = 0.05 + (s2 * 0.03 - s3 * 0.02);
      }

      // End of Chapter III: Book closes, pulls back, spins out & exits!
      if (closeOut > 0.001) {
        px = THREE.MathUtils.lerp(width * 0.5, -1.8, closeOut);
        py = THREE.MathUtils.lerp(-0.08, 1.85, closeOut);
        pz = THREE.MathUtils.lerp(2.35, -3.4, closeOut);
        rx = THREE.MathUtils.lerp(0.05, 0.45, closeOut);
        ry = closeOut * Math.PI * 1.65;
        rz = closeOut * -0.25;
        sc = THREE.MathUtils.lerp(1.38, 0.45, closeOut);
      }
    }

    group.position.set(px, py, pz);
    group.rotation.set(rx, ry, rz);
    group.scale.setScalar(sc);

    // 3. Swing front cover open up to 170 degrees
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = -openAmount * (Math.PI * 0.95);
    }

    // 4. Animate the 6 individual 3D curving flip-pages across Chapters II and III!
    // Continuous flip timeline: 0 -> 1 across s2 and s3
    const flipTimeline = openAmount > 0.25 ? (s2 * 0.58 + s3 * 0.42) * (1 - closeOut) : 0;

    for (let i = 0; i < FLIP_PAGE_COUNT; i++) {
      const pageMesh = pageMeshRefs.current[i];
      if (!pageMesh) continue;

      // Each page flips sequentially within its slice of the scroll timeline
      const sliceStart = i / FLIP_PAGE_COUNT;
      const sliceEnd = (i + 1.15) / FLIP_PAGE_COUNT;
      const rawP = THREE.MathUtils.clamp(
        (flipTimeline - sliceStart) / Math.max(0.001, sliceEnd - sliceStart),
        0,
        1
      );
      // Smooth ease-in-out curve for each page turn
      const p = rawP * rawP * (3 - 2 * rawP);

      // Rotate page around spine from resting right stack (0) to left open cover (-PI * 0.93)
      const baseRightZ = (FLIP_PAGE_COUNT - i) * 0.006;
      const baseLeftZ = i * 0.006;
      pageMesh.position.z =
        depth / 2 - boardThickness - 0.015 + THREE.MathUtils.lerp(baseRightZ, baseLeftZ, p);
      pageMesh.rotation.y = -p * Math.PI * 0.93;

      // Physically bend the page geometry in a graceful 3D arc while mid-flip!
      const geo = pageGeometries[i];
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const archStrength = Math.sin(p * Math.PI) * 0.46 * openAmount;
      const gentleRestArch = openAmount * 0.055;

      for (let v = 0; v < posAttr.count; v++) {
        const vx = posAttr.getX(v);
        const u = vx / pageW; // 0 at spine -> 1 at outer page edge
        const bend = Math.sin(u * Math.PI) * (archStrength + gentleRestArch);
        posAttr.setZ(v, bend);
      }
      posAttr.needsUpdate = true;
      geo.computeVertexNormals();
    }
  });

  return (
    <group ref={rootRef} position={[1.7, 0.04, 0.25]} rotation={[0.1, -0.42, 0.03]}>
      {/* Front cover board hinged cleanly along the left spine edge */}
      <group ref={frontCoverPivotRef} position={[-width / 2, 0, depth / 2 - boardThickness / 2]}>
        <mesh position={[width / 2, 0, 0]} material={frontMaterials}>
          <boxGeometry args={[width, height, boardThickness]} />
        </mesh>
      </group>

      {/* Back cover board */}
      <mesh
        position={[0, 0, -depth / 2 + boardThickness / 2]}
        material={materials.terracottaMat}
      >
        <boxGeometry args={[width, height, boardThickness]} />
      </mesh>

      {/* Curved terracotta spine with gold/cream lettering */}
      <mesh
        position={[-width / 2, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        material={materials.spineMat}
      >
        <cylinderGeometry
          args={[depth / 2, depth / 2, height, 32, 1, false, -Math.PI / 2, Math.PI]}
        />
      </mesh>

      {/* Base right-side archival page block */}
      <mesh position={[0.02, 0, -0.02]} material={materials.pageBlockMat}>
        <boxGeometry args={[pageW, pageH, depth - boardThickness * 2 - 0.04]} />
      </mesh>

      {/* 6 individual 3D curving flip-pages anchored at the spine */}
      <group position={[-width / 2 + 0.05, 0, 0]}>
        {pageGeometries.map((geo, i) => (
          <mesh
            key={i}
            ref={(el) => {
              pageMeshRefs.current[i] = el;
            }}
            geometry={geo}
            material={materials.flipPageMats[i]}
          />
        ))}
      </group>
    </group>
  );
}
