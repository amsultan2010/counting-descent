"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Optional GLB drop-in hook:
// To swap the procedural rifle for a custom GLB model, place your file at
// public/models/rifle.glb, uncomment useGLTF below, and render <primitive object={scene} />.
// import { useGLTF } from "@react-three/drei";

function createWalnutColorAndNormal(): {
  colorMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  const W = 1024;
  const H = 512;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = W;
  cCanvas.height = H;
  const ctx = cCanvas.getContext("2d")!;

  ctx.fillStyle = "#8C4A22";
  ctx.fillRect(0, 0, W, H);

  // Flowing exhibition burled walnut grain
  for (let y = 0; y < H; y += 2) {
    const wave = Math.sin(y * 0.065) * 22 + Math.cos(y * 0.022) * 16;
    const band = (y + Math.round(wave)) % 14;
    if (band < 3) {
      ctx.fillStyle = "rgba(32, 13, 4, 0.44)";
    } else if (band < 6) {
      ctx.fillStyle = "rgba(218, 132, 64, 0.28)";
    } else {
      ctx.fillStyle = "rgba(116, 56, 24, 0.16)";
    }
    ctx.fillRect(0, y, W, 2);
  }

  // Subtle hand-cut diamond checkering pattern in grip & forend bands
  ctx.strokeStyle = "rgba(28, 12, 4, 0.22)";
  ctx.lineWidth = 1.4;
  for (let i = -H; i < W; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H * 0.5, H);
    ctx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 1);
  colorMap.anisotropy = 16;
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;

  // Tangent-space normal map matching the wood grain + subtle pores
  const nSize = 512;
  const nCanvas = document.createElement("canvas");
  nCanvas.width = nSize;
  nCanvas.height = nSize;
  const nCtx = nCanvas.getContext("2d")!;
  const img = nCtx.createImageData(nSize, nSize);

  for (let y = 0; y < nSize; y++) {
    const grainSlope = Math.cos(y * 0.14) * 0.32 + Math.sin(y * 0.05) * 0.2;
    for (let x = 0; x < nSize; x++) {
      const idx = (y * nSize + x) * 4;
      const dx = Math.sin(x * 0.06 + y * 0.1) * 0.15;
      const dy = grainSlope;
      const len = Math.sqrt(dx * dx + dy * dy + 1);
      img.data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(img, 0, 0);

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2, 1);
  normalMap.needsUpdate = true;

  return { colorMap, normalMap };
}

interface RifleSculptureProps {
  opacity?: number;
}

export default function RifleSculpture({ opacity = 1 }: RifleSculptureProps) {
  const {
    stockGeometry,
    cheekPieceGeo,
    barrelLatheGeo,
    boltHandleGeo,
    triggerGuardGeo,
    slingGeo,
    walnutColorMap,
    walnutNormalMap,
    walnutMat,
    steelMat,
    darkSteelMat,
    goldMat,
    leatherMat,
  } = useMemo(() => {
    // 1. High-poly sculpted exhibition walnut stock & forend
    const shape = new THREE.Shape();
    shape.moveTo(-2.94, -0.41); // buttstock toe
    shape.lineTo(-2.96, 0.16); // buttstock heel
    shape.quadraticCurveTo(-2.2, 0.19, -1.6, 0.03); // comb
    shape.quadraticCurveTo(-1.3, -0.05, -1.04, 0.08); // narrow wrist
    shape.lineTo(1.04, 0.08); // forend top
    shape.lineTo(1.52, 0.03); // nose cap top
    shape.lineTo(1.52, -0.095); // nose cap bottom
    shape.lineTo(0.46, -0.145); // forend underside
    shape.lineTo(-0.88, -0.175); // magazine belly
    shape.quadraticCurveTo(-1.2, -0.24, -1.48, -0.32); // semi-pistol grip
    shape.quadraticCurveTo(-2.16, -0.36, -2.94, -0.41); // lower buttstock sweep

    const sGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.135,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.038,
      bevelSegments: 12,
      curveSegments: 36,
    });
    sGeo.translate(0, 0, -0.0675);
    sGeo.computeVertexNormals();

    // Raised sculpted cheek-piece
    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(-2.66, -0.17);
    cheekShape.quadraticCurveTo(-2.22, 0.095, -1.78, -0.04);
    cheekShape.quadraticCurveTo(-2.15, -0.28, -2.66, -0.17);
    const cGeo = new THREE.ExtrudeGeometry(cheekShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 6,
    });
    cGeo.translate(0, 0, 0.072);
    cGeo.computeVertexNormals();

    // 2. Precision-turned LatheGeometry stepped military barrel (40 radial segments)
    const barrelProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.088, 0.0), // reinforced breech ring
      new THREE.Vector2(0.088, 0.25),
      new THREE.Vector2(0.076, 0.36), // chamber taper
      new THREE.Vector2(0.065, 0.88),
      new THREE.Vector2(0.056, 1.52), // forend band collar
      new THREE.Vector2(0.047, 2.38),
      new THREE.Vector2(0.055, 2.48), // sight mount ring
      new THREE.Vector2(0.044, 2.66),
      new THREE.Vector2(0.048, 2.74), // subtle crown flare
      new THREE.Vector2(0.025, 2.74), // crown lip
      new THREE.Vector2(0.025, 2.6), // recessed dark bore
    ];
    const bLathe = new THREE.LatheGeometry(barrelProfile, 40);
    bLathe.rotateZ(-Math.PI / 2);

    // 3. Swept turned-down steel bolt handle
    const boltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, 0.195, 0.04),
      new THREE.Vector3(-0.64, 0.185, 0.155),
      new THREE.Vector3(-0.7, 0.13, 0.225),
      new THREE.Vector3(-0.74, 0.065, 0.245),
    ]);
    const bhGeo = new THREE.TubeGeometry(boltCurve, 28, 0.02, 14, false);

    // 4. Curved antique-gold trigger guard bow
    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, -0.15, 0),
      new THREE.Vector3(-0.66, -0.35, 0),
      new THREE.Vector3(-0.98, -0.37, 0),
      new THREE.Vector3(-1.18, -0.205, 0),
    ]);
    const tgGeo = new THREE.TubeGeometry(guardCurve, 36, 0.019, 14, false);

    // 5. Gently draped vintage leather sling suspended cleanly between front & rear swivels
    const slingCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.26, -0.4, 0),
      new THREE.Vector3(-1.45, -0.58, 0.05),
      new THREE.Vector3(-0.35, -0.52, 0.03),
      new THREE.Vector3(0.65, -0.34, -0.02),
      new THREE.Vector3(1.44, -0.13, 0),
    ]);
    const slGeo = new THREE.TubeGeometry(slingCurve, 44, 0.022, 8, false);
    slGeo.scale(1, 0.45, 1.55);

    const { colorMap, normalMap } = createWalnutColorAndNormal();

    const wMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      color: "#C47842",
      roughness: 0.36,
      metalness: 0.14,
      transparent: true,
      opacity: 1,
    });

    const stMat = new THREE.MeshStandardMaterial({
      color: "#EBE6DD",
      roughness: 0.18,
      metalness: 0.94,
      transparent: true,
      opacity: 1,
    });

    const dStMat = new THREE.MeshStandardMaterial({
      color: "#36322E",
      roughness: 0.3,
      metalness: 0.88,
      transparent: true,
      opacity: 1,
    });

    const gMat = new THREE.MeshStandardMaterial({
      color: "#F0C86B",
      roughness: 0.16,
      metalness: 0.95,
      transparent: true,
      opacity: 1,
    });

    const lMat = new THREE.MeshStandardMaterial({
      color: "#522A15",
      roughness: 0.68,
      metalness: 0.08,
      transparent: true,
      opacity: 1,
    });

    return {
      stockGeometry: sGeo,
      cheekPieceGeo: cGeo,
      barrelLatheGeo: bLathe,
      boltHandleGeo: bhGeo,
      triggerGuardGeo: tgGeo,
      slingGeo: slGeo,
      walnutColorMap: colorMap,
      walnutNormalMap: normalMap,
      walnutMat: wMat,
      steelMat: stMat,
      darkSteelMat: dStMat,
      goldMat: gMat,
      leatherMat: lMat,
    };
  }, []);

  useMemo(() => {
    walnutMat.opacity = opacity;
    steelMat.opacity = opacity;
    darkSteelMat.opacity = opacity;
    goldMat.opacity = opacity;
    leatherMat.opacity = opacity;
  }, [opacity, walnutMat, steelMat, darkSteelMat, goldMat, leatherMat]);

  useEffect(() => {
    return () => {
      stockGeometry.dispose();
      cheekPieceGeo.dispose();
      barrelLatheGeo.dispose();
      boltHandleGeo.dispose();
      triggerGuardGeo.dispose();
      slingGeo.dispose();
      walnutColorMap.dispose();
      walnutNormalMap.dispose();
      walnutMat.dispose();
      steelMat.dispose();
      darkSteelMat.dispose();
      goldMat.dispose();
      leatherMat.dispose();
    };
  }, [
    stockGeometry,
    cheekPieceGeo,
    barrelLatheGeo,
    boltHandleGeo,
    triggerGuardGeo,
    slingGeo,
    walnutColorMap,
    walnutNormalMap,
    walnutMat,
    steelMat,
    darkSteelMat,
    goldMat,
    leatherMat,
  ]);

  return (
    <group>
      {/* Sculpted exhibition walnut stock & raised cheek-piece */}
      <mesh geometry={stockGeometry} material={walnutMat} />
      <mesh geometry={cheekPieceGeo} material={walnutMat} />

      {/* Recessed finger grooves along both sides of forend */}
      <mesh position={[0.24, -0.02, 0.102]} material={darkSteelMat}>
        <boxGeometry args={[0.82, 0.03, 0.015]} />
      </mesh>
      <mesh position={[0.24, -0.02, -0.102]} material={darkSteelMat}>
        <boxGeometry args={[0.82, 0.03, 0.015]} />
      </mesh>

      {/* Gold buttplate, trapdoor hinge, heel tang & pistol grip cap */}
      <mesh position={[-2.96, -0.12, 0]} rotation={[0, 0, -0.04]} material={goldMat}>
        <boxGeometry args={[0.058, 0.59, 0.18]} />
      </mesh>
      <mesh position={[-2.99, -0.12, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.015, 0.22, 0.075]} />
      </mesh>
      <mesh position={[-2.82, 0.178, 0]} material={goldMat}>
        <boxGeometry args={[0.28, 0.026, 0.14]} />
      </mesh>
      <mesh position={[-1.47, -0.312, 0]} rotation={[0, 0, -0.36]} material={goldMat}>
        <boxGeometry args={[0.145, 0.028, 0.155]} />
      </mesh>

      {/* Machined cylindrical receiver, charger bridge, gold side inlay & recoil lug */}
      <mesh position={[-0.44, 0.135, 0]} material={steelMat}>
        <boxGeometry args={[1.04, 0.185, 0.195]} />
      </mesh>
      <mesh position={[-0.44, 0.218, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.088, 0.088, 1.02, 32]} />
      </mesh>
      <mesh position={[-0.44, 0.135, 0.099]} material={goldMat}>
        <boxGeometry args={[0.72, 0.024, 0.008]} />
      </mesh>
      <mesh position={[-0.44, 0.135, -0.099]} material={goldMat}>
        <boxGeometry args={[0.72, 0.024, 0.008]} />
      </mesh>
      <mesh position={[-0.91, 0.248, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.17, 0.072, 0.155]} />
      </mesh>
      <mesh position={[0.02, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
        <cylinderGeometry args={[0.025, 0.025, 0.225, 16]} />
      </mesh>

      {/* Hollowed ejection port & extractor rail */}
      <mesh position={[-0.36, 0.188, 0.072]} material={darkSteelMat}>
        <boxGeometry args={[0.44, 0.082, 0.078]} />
      </mesh>

      {/* Detailed bolt body, fluted extractor, cocking shroud, safety flag, swept handle & brass bolt sphere */}
      <mesh position={[-0.66, 0.198, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.051, 0.051, 0.68, 28]} />
      </mesh>
      <mesh position={[-1.03, 0.198, 0]} rotation={[0, 0, -Math.PI / 2]} material={darkSteelMat}>
        <cylinderGeometry args={[0.064, 0.058, 0.15, 24]} />
      </mesh>
      <mesh position={[-1.03, 0.27, 0]} material={goldMat}>
        <boxGeometry args={[0.085, 0.064, 0.026]} />
      </mesh>
      <mesh geometry={boltHandleGeo} material={steelMat} />
      <mesh position={[-0.74, 0.062, 0.245]} material={goldMat}>
        <sphereGeometry args={[0.052, 24, 24]} />
      </mesh>

      {/* Precision LatheGeometry stepped military barrel */}
      <mesh position={[0.04, 0.168, 0]} geometry={barrelLatheGeo} material={steelMat} />

      {/* Under-barrel steel cleaning rod */}
      <mesh position={[1.94, 0.074, 0]} rotation={[0, 0, -Math.PI / 2]} material={darkSteelMat}>
        <cylinderGeometry args={[0.014, 0.014, 1.48, 16]} />
      </mesh>

      {/* Upper walnut handguard + ventilated brass collar rings */}
      <mesh position={[0.66, 0.148, 0]} rotation={[0, 0, -Math.PI / 2]} material={walnutMat}>
        <cylinderGeometry args={[0.074, 0.088, 1.66, 28]} />
      </mesh>
      <mesh position={[0.36, 0.074, 0]} material={goldMat}>
        <boxGeometry args={[0.095, 0.28, 0.22]} />
      </mesh>
      <mesh position={[1.44, 0.062, 0]} material={goldMat}>
        <boxGeometry args={[0.115, 0.26, 0.21]} />
      </mesh>
      {/* Brass band tension springs */}
      <mesh position={[0.5, 0.04, 0.105]} material={goldMat}>
        <boxGeometry args={[0.18, 0.022, 0.015]} />
      </mesh>

      {/* Bayonet lug & stacking bar */}
      <mesh position={[1.98, 0.096, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.24, 0.074, 0.06]} />
      </mesh>

      {/* Hooded front sight tunnel + gold sight blade */}
      <mesh position={[2.6, 0.254, 0]} rotation={[0, Math.PI / 2, 0]} material={steelMat}>
        <torusGeometry args={[0.07, 0.013, 14, 28, Math.PI * 1.35]} />
      </mesh>
      <mesh position={[2.6, 0.242, 0]} material={goldMat}>
        <boxGeometry args={[0.082, 0.105, 0.022]} />
      </mesh>

      {/* Rear micrometer tangent elevation sight with protective ears */}
      <mesh position={[0.16, 0.268, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.3, 0.068, 0.125]} />
      </mesh>
      <mesh position={[0.18, 0.31, 0]} material={goldMat}>
        <boxGeometry args={[0.22, 0.028, 0.09]} />
      </mesh>

      {/* Magazine floorplate, release latch, curved gold trigger guard & steel trigger */}
      <mesh position={[-0.36, -0.185, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.5, 0.044, 0.15]} />
      </mesh>
      <mesh geometry={triggerGuardGeo} material={goldMat} />
      <mesh position={[-0.84, -0.22, 0]} rotation={[0, 0, 0.28]} material={steelMat}>
        <boxGeometry args={[0.024, 0.14, 0.026]} />
      </mesh>

      {/* Antique-gold sling swivels + draped vintage leather sling */}
      <mesh position={[-2.26, -0.385, 0]} rotation={[0, Math.PI / 2, 0]} material={goldMat}>
        <torusGeometry args={[0.06, 0.014, 14, 28]} />
      </mesh>
      <mesh position={[1.44, -0.105, 0]} rotation={[0, Math.PI / 2, 0]} material={goldMat}>
        <torusGeometry args={[0.06, 0.014, 14, 28]} />
      </mesh>
      <mesh geometry={slingGeo} material={leatherMat} />
    </group>
  );
}
