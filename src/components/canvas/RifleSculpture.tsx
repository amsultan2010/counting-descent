"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Optional GLB drop-in hook:
// To swap the procedural rifle for a custom GLB model, place your file at
// public/models/rifle.glb, uncomment useGLTF below, and render <primitive object={scene} />.
// import { useGLTF } from "@react-three/drei";

function createWalnutTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#7D3E1C";
  ctx.fillRect(0, 0, 1024, 512);

  // Flowing organic exhibition-grade walnut grain
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.07) * 20 + Math.cos(y * 0.025) * 14;
    const band = (y + Math.round(wave)) % 12;
    if (band < 3) {
      ctx.fillStyle = "rgba(32, 13, 5, 0.42)";
    } else if (band < 6) {
      ctx.fillStyle = "rgba(205, 120, 56, 0.24)";
    } else {
      ctx.fillStyle = "rgba(105, 48, 20, 0.16)";
    }
    ctx.fillRect(0, y, 1024, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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
    walnutTex,
    walnutMat,
    steelMat,
    darkSteelMat,
    goldMat,
  } = useMemo(() => {
    // 1. Sculpted museum-grade walnut stock & forend
    const shape = new THREE.Shape();
    shape.moveTo(-2.92, -0.4); // buttstock toe
    shape.lineTo(-2.94, 0.16); // buttstock heel
    shape.quadraticCurveTo(-2.2, 0.18, -1.6, 0.03); // sculpted comb
    shape.quadraticCurveTo(-1.3, -0.05, -1.04, 0.08); // narrow wrist
    shape.lineTo(1.0, 0.08); // forend top
    shape.lineTo(1.48, 0.03); // nose cap top
    shape.lineTo(1.48, -0.095); // nose cap bottom
    shape.lineTo(0.46, -0.145); // forend underside
    shape.lineTo(-0.88, -0.17); // magazine belly
    shape.quadraticCurveTo(-1.2, -0.23, -1.48, -0.31); // pronounced semi-pistol grip
    shape.quadraticCurveTo(-2.15, -0.35, -2.92, -0.4); // lower buttstock sweep

    const sGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.135,
      bevelEnabled: true,
      bevelThickness: 0.048,
      bevelSize: 0.036,
      bevelSegments: 10,
      curveSegments: 32,
    });
    sGeo.translate(0, 0, -0.0675);
    sGeo.computeVertexNormals();

    // Raised sculpted cheek-piece on left side of buttstock
    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(-2.65, -0.17);
    cheekShape.quadraticCurveTo(-2.22, 0.09, -1.78, -0.04);
    cheekShape.quadraticCurveTo(-2.15, -0.27, -2.65, -0.17);
    const cGeo = new THREE.ExtrudeGeometry(cheekShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 6,
    });
    cGeo.translate(0, 0, 0.072);
    cGeo.computeVertexNormals();

    // 2. Continuous precision-turned LatheGeometry stepped military barrel (36 radial segments)
    const barrelProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.084, 0.0), // breech ring
      new THREE.Vector2(0.084, 0.24),
      new THREE.Vector2(0.074, 0.34), // chamber step
      new THREE.Vector2(0.064, 0.85), // mid taper
      new THREE.Vector2(0.054, 1.48), // forend band step
      new THREE.Vector2(0.046, 2.38), // slim barrel
      new THREE.Vector2(0.052, 2.46), // front sight collar
      new THREE.Vector2(0.043, 2.66), // muzzle taper
      new THREE.Vector2(0.043, 2.74), // muzzle crown outer
      new THREE.Vector2(0.024, 2.74), // crown lip
      new THREE.Vector2(0.024, 2.62), // recessed bore
    ];
    const bLathe = new THREE.LatheGeometry(barrelProfile, 36);
    bLathe.rotateZ(-Math.PI / 2);

    // 3. Swept turned-down steel bolt handle (TubeGeometry)
    const boltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, 0.19, 0.04),
      new THREE.Vector3(-0.64, 0.18, 0.15),
      new THREE.Vector3(-0.7, 0.13, 0.22),
      new THREE.Vector3(-0.73, 0.07, 0.24),
    ]);
    const bhGeo = new THREE.TubeGeometry(boltCurve, 24, 0.019, 12, false);

    // 4. Curved antique-gold trigger guard bow
    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, -0.145, 0),
      new THREE.Vector3(-0.66, -0.34, 0),
      new THREE.Vector3(-0.98, -0.36, 0),
      new THREE.Vector3(-1.18, -0.2, 0),
    ]);
    const tgGeo = new THREE.TubeGeometry(guardCurve, 32, 0.018, 12, false);

    const wTex = createWalnutTexture();

    const wMat = new THREE.MeshStandardMaterial({
      map: wTex,
      bumpMap: wTex,
      bumpScale: 0.015,
      color: "#BE723C",
      roughness: 0.36,
      metalness: 0.14,
      transparent: true,
      opacity: 1,
    });

    const stMat = new THREE.MeshStandardMaterial({
      color: "#E8E3DA",
      roughness: 0.18,
      metalness: 0.94,
      transparent: true,
      opacity: 1,
    });

    const dStMat = new THREE.MeshStandardMaterial({
      color: "#383430",
      roughness: 0.32,
      metalness: 0.88,
      transparent: true,
      opacity: 1,
    });

    const gMat = new THREE.MeshStandardMaterial({
      color: "#EFC566",
      roughness: 0.18,
      metalness: 0.95,
      transparent: true,
      opacity: 1,
    });

    return {
      stockGeometry: sGeo,
      cheekPieceGeo: cGeo,
      barrelLatheGeo: bLathe,
      boltHandleGeo: bhGeo,
      triggerGuardGeo: tgGeo,
      walnutTex: wTex,
      walnutMat: wMat,
      steelMat: stMat,
      darkSteelMat: dStMat,
      goldMat: gMat,
    };
  }, []);

  useMemo(() => {
    walnutMat.opacity = opacity;
    steelMat.opacity = opacity;
    darkSteelMat.opacity = opacity;
    goldMat.opacity = opacity;
  }, [opacity, walnutMat, steelMat, darkSteelMat, goldMat]);

  useEffect(() => {
    return () => {
      stockGeometry.dispose();
      cheekPieceGeo.dispose();
      barrelLatheGeo.dispose();
      boltHandleGeo.dispose();
      triggerGuardGeo.dispose();
      walnutTex.dispose();
      walnutMat.dispose();
      steelMat.dispose();
      darkSteelMat.dispose();
      goldMat.dispose();
    };
  }, [
    stockGeometry,
    cheekPieceGeo,
    barrelLatheGeo,
    boltHandleGeo,
    triggerGuardGeo,
    walnutTex,
    walnutMat,
    steelMat,
    darkSteelMat,
    goldMat,
  ]);

  return (
    <group>
      {/* Sculpted exhibition walnut stock & cheek-piece */}
      <mesh geometry={stockGeometry} material={walnutMat} />
      <mesh geometry={cheekPieceGeo} material={walnutMat} />

      {/* Recessed finger groove along forend sides */}
      <mesh position={[0.22, -0.02, 0.1]} material={darkSteelMat}>
        <boxGeometry args={[0.78, 0.028, 0.014]} />
      </mesh>
      <mesh position={[0.22, -0.02, -0.1]} material={darkSteelMat}>
        <boxGeometry args={[0.78, 0.028, 0.014]} />
      </mesh>

      {/* Gold buttplate + heel tang + pistol grip cap */}
      <mesh position={[-2.94, -0.12, 0]} rotation={[0, 0, -0.04]} material={goldMat}>
        <boxGeometry args={[0.056, 0.58, 0.175]} />
      </mesh>
      <mesh position={[-2.8, 0.175, 0]} material={goldMat}>
        <boxGeometry args={[0.26, 0.026, 0.135]} />
      </mesh>
      <mesh position={[-1.46, -0.305, 0]} rotation={[0, 0, -0.35]} material={goldMat}>
        <boxGeometry args={[0.14, 0.028, 0.15]} />
      </mesh>

      {/* Machined cylindrical receiver, charger bridge, recoil cross-bolt */}
      <mesh position={[-0.44, 0.135, 0]} material={steelMat}>
        <boxGeometry args={[1.02, 0.185, 0.19]} />
      </mesh>
      <mesh position={[-0.44, 0.215, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.086, 0.086, 1.0, 32]} />
      </mesh>
      <mesh position={[-0.9, 0.245, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.16, 0.07, 0.15]} />
      </mesh>
      <mesh position={[0.02, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
        <cylinderGeometry args={[0.024, 0.024, 0.22, 16]} />
      </mesh>

      {/* Ejection port */}
      <mesh position={[-0.36, 0.185, 0.072]} material={darkSteelMat}>
        <boxGeometry args={[0.42, 0.08, 0.075]} />
      </mesh>

      {/* Bolt body, cocking shroud, safety flag, swept handle & brass bolt knob */}
      <mesh position={[-0.66, 0.195, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.05, 0.05, 0.66, 24]} />
      </mesh>
      <mesh position={[-1.02, 0.195, 0]} rotation={[0, 0, -Math.PI / 2]} material={darkSteelMat}>
        <cylinderGeometry args={[0.062, 0.056, 0.14, 24]} />
      </mesh>
      <mesh position={[-1.02, 0.265, 0]} material={goldMat}>
        <boxGeometry args={[0.08, 0.06, 0.024]} />
      </mesh>
      <mesh geometry={boltHandleGeo} material={steelMat} />
      <mesh position={[-0.73, 0.065, 0.24]} material={goldMat}>
        <sphereGeometry args={[0.05, 22, 22]} />
      </mesh>

      {/* Precision LatheGeometry stepped military barrel */}
      <mesh position={[0.04, 0.165, 0]} geometry={barrelLatheGeo} material={steelMat} />

      {/* Under-barrel steel cleaning rod */}
      <mesh position={[1.92, 0.072, 0]} rotation={[0, 0, -Math.PI / 2]} material={darkSteelMat}>
        <cylinderGeometry args={[0.013, 0.013, 1.45, 14]} />
      </mesh>

      {/* Upper walnut handguard */}
      <mesh position={[0.64, 0.145, 0]} rotation={[0, 0, -Math.PI / 2]} material={walnutMat}>
        <cylinderGeometry args={[0.072, 0.086, 1.62, 24]} />
      </mesh>

      {/* Sculpted brass barrel bands + nose cap */}
      <mesh position={[0.36, 0.072, 0]} material={goldMat}>
        <boxGeometry args={[0.09, 0.275, 0.215]} />
      </mesh>
      <mesh position={[1.42, 0.06, 0]} material={goldMat}>
        <boxGeometry args={[0.11, 0.255, 0.205]} />
      </mesh>

      {/* Bayonet lug & stacking bar */}
      <mesh position={[1.96, 0.095, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.22, 0.072, 0.058]} />
      </mesh>

      {/* Hooded front sight tunnel + gold sight blade */}
      <mesh position={[2.6, 0.25, 0]} rotation={[0, Math.PI / 2, 0]} material={steelMat}>
        <torusGeometry args={[0.068, 0.012, 12, 28, Math.PI * 1.35]} />
      </mesh>
      <mesh position={[2.6, 0.24, 0]} material={goldMat}>
        <boxGeometry args={[0.08, 0.1, 0.02]} />
      </mesh>

      {/* Rear tangent micrometer elevation sight */}
      <mesh position={[0.16, 0.265, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.28, 0.065, 0.12]} />
      </mesh>
      <mesh position={[0.18, 0.305, 0]} material={goldMat}>
        <boxGeometry args={[0.2, 0.026, 0.085]} />
      </mesh>

      {/* Magazine floorplate, trigger guard & curved steel trigger */}
      <mesh position={[-0.36, -0.18, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.48, 0.042, 0.145]} />
      </mesh>
      <mesh geometry={triggerGuardGeo} material={goldMat} />
      <mesh position={[-0.84, -0.215, 0]} rotation={[0, 0, 0.28]} material={steelMat}>
        <boxGeometry args={[0.022, 0.135, 0.024]} />
      </mesh>

      {/* Antique-gold sling swivels */}
      <mesh position={[-2.26, -0.38, 0]} rotation={[0, Math.PI / 2, 0]} material={goldMat}>
        <torusGeometry args={[0.058, 0.013, 12, 24]} />
      </mesh>
      <mesh position={[1.42, -0.1, 0]} rotation={[0, Math.PI / 2, 0]} material={goldMat}>
        <torusGeometry args={[0.058, 0.013, 12, 24]} />
      </mesh>
    </group>
  );
}
