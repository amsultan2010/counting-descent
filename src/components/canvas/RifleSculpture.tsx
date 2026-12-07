"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Optional GLB drop-in hook:
// To swap the procedural rifle for a custom GLB model, place your file at
// public/models/rifle.glb, uncomment useGLTF below, and render <primitive object={scene} />.
// import { useGLTF } from "@react-three/drei";

function createWalnutTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  // Rich hand-rubbed walnut-amber base (distinct from black void & gold helix)
  ctx.fillStyle = "#6E381A";
  ctx.fillRect(0, 0, 512, 256);

  // Flowing organic wood-grain striations
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.14) * 14 + Math.cos(y * 0.05) * 8;
    const isDark = (y + Math.round(wave)) % 6 < 3;
    ctx.fillStyle = isDark ? "rgba(42, 18, 8, 0.34)" : "rgba(182, 102, 46, 0.24)";
    ctx.fillRect(0, y, 512, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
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
    stockEdges,
    receiverGeo,
    triggerGuardGeo,
    walnutTex,
    walnutMat,
    steelMat,
    darkSteelMat,
    goldMat,
    wireMat,
  } = useMemo(() => {
    // High-resolution sculpted vintage wartime rifle stock & forend (M1903 / M1 Garand profile)
    const shape = new THREE.Shape();
    shape.moveTo(-2.82, -0.37); // buttstock toe
    shape.lineTo(-2.85, 0.15); // buttstock heel
    shape.quadraticCurveTo(-2.15, 0.15, -1.56, 0.02); // sculpted comb
    shape.quadraticCurveTo(-1.28, -0.05, -1.04, 0.07); // grip wrist top
    shape.lineTo(0.88, 0.07); // forend top
    shape.lineTo(1.32, 0.03); // nose cap top
    shape.lineTo(1.32, -0.09); // nose cap bottom
    shape.lineTo(0.45, -0.14); // forend underside
    shape.lineTo(-0.9, -0.16); // magazine belly
    shape.quadraticCurveTo(-1.24, -0.2, -1.48, -0.25); // curved pistol grip underside
    shape.quadraticCurveTo(-2.12, -0.32, -2.82, -0.37); // lower buttstock

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.034,
      bevelSize: 0.028,
      bevelSegments: 6,
      curveSegments: 24,
    };

    const sGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    sGeo.translate(0, 0, -0.06);
    sGeo.computeVertexNormals();

    const sEdges = new THREE.EdgesGeometry(sGeo, 26);

    // Chamfered steel receiver
    const rGeo = new THREE.BoxGeometry(0.96, 0.18, 0.175);

    // Curved brass trigger guard
    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, -0.14, 0),
      new THREE.Vector3(-0.71, -0.32, 0),
      new THREE.Vector3(-0.98, -0.34, 0),
      new THREE.Vector3(-1.14, -0.18, 0),
    ]);
    const tgGeo = new THREE.TubeGeometry(guardCurve, 28, 0.017, 10, false);

    const wTex = createWalnutTexture();

    // Rich hand-rubbed walnut-bronze stock material
    const wMat = new THREE.MeshStandardMaterial({
      map: wTex,
      color: "#9B562B",
      roughness: 0.36,
      metalness: 0.18,
      transparent: true,
      opacity: 1,
    });

    // Brushed pewter / satin silver-white steel for barrel, receiver, and bolt
    const stMat = new THREE.MeshStandardMaterial({
      color: "#DFD9CF",
      roughness: 0.22,
      metalness: 0.9,
      transparent: true,
      opacity: 1,
    });

    // Deeper gunmetal accent for ejection port & sights
    const dStMat = new THREE.MeshStandardMaterial({
      color: "#524D47",
      roughness: 0.32,
      metalness: 0.85,
      transparent: true,
      opacity: 1,
    });

    // Burnished 24k antique gold hardware
    const gMat = new THREE.MeshStandardMaterial({
      color: "#E5BA5C",
      roughness: 0.2,
      metalness: 0.92,
      transparent: true,
      opacity: 1,
    });

    // Subtle golden edge accent on the wood stock
    const lMat = new THREE.LineBasicMaterial({
      color: "#E5BA5C",
      transparent: true,
      opacity: 0.28,
    });

    return {
      stockGeometry: sGeo,
      stockEdges: sEdges,
      receiverGeo: rGeo,
      triggerGuardGeo: tgGeo,
      walnutTex: wTex,
      walnutMat: wMat,
      steelMat: stMat,
      darkSteelMat: dStMat,
      goldMat: gMat,
      wireMat: lMat,
    };
  }, []);

  useMemo(() => {
    walnutMat.opacity = opacity;
    steelMat.opacity = opacity;
    darkSteelMat.opacity = opacity;
    goldMat.opacity = opacity;
    wireMat.opacity = 0.28 * opacity;
  }, [opacity, walnutMat, steelMat, darkSteelMat, goldMat, wireMat]);

  useEffect(() => {
    return () => {
      stockGeometry.dispose();
      stockEdges.dispose();
      receiverGeo.dispose();
      triggerGuardGeo.dispose();
      walnutTex.dispose();
      walnutMat.dispose();
      steelMat.dispose();
      darkSteelMat.dispose();
      goldMat.dispose();
      wireMat.dispose();
    };
  }, [
    stockGeometry,
    stockEdges,
    receiverGeo,
    triggerGuardGeo,
    walnutTex,
    walnutMat,
    steelMat,
    darkSteelMat,
    goldMat,
    wireMat,
  ]);

  return (
    <group>
      {/* Sculpted hand-rubbed walnut stock & forend */}
      <mesh geometry={stockGeometry} material={walnutMat} />
      <lineSegments geometry={stockEdges} material={wireMat} />

      {/* Contoured antique-gold buttplate */}
      <mesh position={[-2.85, -0.11, 0]} rotation={[0, 0, -0.05]} material={goldMat}>
        <boxGeometry args={[0.05, 0.52, 0.155]} />
      </mesh>

      {/* Brushed silver-steel receiver & top bridge */}
      <mesh position={[-0.45, 0.12, 0]} geometry={receiverGeo} material={steelMat} />
      <mesh position={[-0.45, 0.195, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.072, 0.072, 0.94, 24]} />
      </mesh>
      {/* Recessed ejection port detail */}
      <mesh position={[-0.36, 0.17, 0.065]} material={darkSteelMat}>
        <boxGeometry args={[0.36, 0.07, 0.07]} />
      </mesh>

      {/* Bolt body, shroud, turned-down bolt handle & gold knob */}
      <mesh position={[-0.64, 0.175, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.044, 0.044, 0.56, 20]} />
      </mesh>
      <mesh position={[-0.62, 0.145, 0.13]} rotation={[Math.PI / 2, 0, 0.18]} material={steelMat}>
        <cylinderGeometry args={[0.017, 0.02, 0.17, 14]} />
      </mesh>
      <mesh position={[-0.62, 0.135, 0.22]} material={goldMat}>
        <sphereGeometry args={[0.042, 18, 18]} />
      </mesh>

      {/* Stepped tapered brushed-steel barrel (chamber -> mid -> muzzle) */}
      <mesh position={[0.25, 0.145, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.056, 0.068, 0.65, 24]} />
      </mesh>
      <mesh position={[1.45, 0.145, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.036, 0.054, 2.05, 24]} />
      </mesh>

      {/* Upper walnut handguard */}
      <mesh position={[0.52, 0.125, 0]} rotation={[0, 0, -Math.PI / 2]} material={walnutMat}>
        <cylinderGeometry args={[0.064, 0.075, 1.48, 18]} />
      </mesh>

      {/* Sculpted burnished-gold barrel bands with tension bolts */}
      <mesh position={[0.3, 0.065, 0]} material={goldMat}>
        <boxGeometry args={[0.075, 0.25, 0.195]} />
      </mesh>
      <mesh position={[1.25, 0.055, 0]} material={goldMat}>
        <boxGeometry args={[0.085, 0.23, 0.185]} />
      </mesh>

      {/* Bayonet lug & stacking swivel under forend */}
      <mesh position={[1.62, 0.085, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.16, 0.065, 0.05]} />
      </mesh>

      {/* Muzzle crown, front sight hood & blade */}
      <mesh position={[2.46, 0.145, 0]} rotation={[0, 0, -Math.PI / 2]} material={goldMat}>
        <cylinderGeometry args={[0.045, 0.045, 0.08, 20]} />
      </mesh>
      <mesh position={[2.34, 0.225, 0]} rotation={[0, Math.PI / 2, 0]} material={steelMat}>
        <torusGeometry args={[0.058, 0.01, 10, 20, Math.PI * 1.25]} />
      </mesh>
      <mesh position={[2.34, 0.215, 0]} material={goldMat}>
        <boxGeometry args={[0.07, 0.09, 0.018]} />
      </mesh>

      {/* Rear tangent aperture sight */}
      <mesh position={[-0.84, 0.24, 0]} material={goldMat}>
        <boxGeometry args={[0.12, 0.085, 0.11]} />
      </mesh>

      {/* Magazine floorplate & curved trigger guard */}
      <mesh position={[-0.36, -0.17, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.42, 0.035, 0.13]} />
      </mesh>
      <mesh geometry={triggerGuardGeo} material={goldMat} />
      <mesh position={[-0.85, -0.2, 0]} rotation={[0, 0, 0.26]} material={steelMat}>
        <boxGeometry args={[0.02, 0.12, 0.022]} />
      </mesh>

      {/* Antique-gold sling swivels */}
      <mesh position={[-2.2, -0.35, 0]} rotation={[0, Math.PI / 2, 0]} material={goldMat}>
        <torusGeometry args={[0.05, 0.012, 10, 20]} />
      </mesh>
      <mesh position={[1.25, -0.095, 0]} rotation={[0, Math.PI / 2, 0]} material={goldMat}>
        <torusGeometry args={[0.05, 0.012, 10, 20]} />
      </mesh>
    </group>
  );
}
