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

  // Rich hand-rubbed exhibition walnut base
  ctx.fillStyle = "#7D3F1D";
  ctx.fillRect(0, 0, 1024, 512);

  // Flowing organic burled walnut wood-grain striations
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.08) * 18 + Math.cos(y * 0.03) * 12;
    const band = (y + Math.round(wave)) % 10;
    if (band < 3) {
      ctx.fillStyle = "rgba(38, 16, 6, 0.38)";
    } else if (band < 6) {
      ctx.fillStyle = "rgba(196, 114, 52, 0.22)";
    } else {
      ctx.fillStyle = "rgba(110, 52, 22, 0.16)";
    }
    ctx.fillRect(0, y, 1024, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = 8;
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
    triggerGuardGeo,
    walnutTex,
    walnutMat,
    steelMat,
    darkSteelMat,
    goldMat,
  } = useMemo(() => {
    // High-resolution museum-grade vintage wartime rifle stock & forend
    const shape = new THREE.Shape();
    shape.moveTo(-2.88, -0.39); // buttstock toe
    shape.lineTo(-2.9, 0.16); // buttstock heel
    shape.quadraticCurveTo(-2.18, 0.17, -1.58, 0.03); // sculpted comb
    shape.quadraticCurveTo(-1.3, -0.05, -1.04, 0.08); // wrist
    shape.lineTo(0.95, 0.08); // forend top
    shape.lineTo(1.42, 0.03); // nose cap top
    shape.lineTo(1.42, -0.095); // nose cap bottom
    shape.lineTo(0.45, -0.145); // forend underside
    shape.lineTo(-0.88, -0.17); // magazine belly
    shape.quadraticCurveTo(-1.24, -0.22, -1.5, -0.27); // pistol grip curve
    shape.quadraticCurveTo(-2.15, -0.34, -2.88, -0.39); // lower buttstock

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.13,
      bevelEnabled: true,
      bevelThickness: 0.042,
      bevelSize: 0.032,
      bevelSegments: 8,
      curveSegments: 28,
    };

    const sGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    sGeo.translate(0, 0, -0.065);
    sGeo.computeVertexNormals();

    // Sculpted raised walnut cheek-piece on left side of buttstock
    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(-2.62, -0.16);
    cheekShape.quadraticCurveTo(-2.22, 0.08, -1.78, -0.04);
    cheekShape.quadraticCurveTo(-2.15, -0.25, -2.62, -0.16);
    const cGeo = new THREE.ExtrudeGeometry(cheekShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4,
    });
    cGeo.translate(0, 0, 0.068);
    cGeo.computeVertexNormals();

    // Curved brass trigger guard
    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, -0.145, 0),
      new THREE.Vector3(-0.68, -0.34, 0),
      new THREE.Vector3(-0.98, -0.36, 0),
      new THREE.Vector3(-1.16, -0.19, 0),
    ]);
    const tgGeo = new THREE.TubeGeometry(guardCurve, 32, 0.018, 12, false);

    const wTex = createWalnutTexture();

    const wMat = new THREE.MeshStandardMaterial({
      map: wTex,
      color: "#A85D2F",
      roughness: 0.34,
      metalness: 0.16,
      transparent: true,
      opacity: 1,
    });

    // Satin brushed-chrome / warm silver steel
    const stMat = new THREE.MeshStandardMaterial({
      color: "#E4DFD6",
      roughness: 0.2,
      metalness: 0.92,
      transparent: true,
      opacity: 1,
    });

    // Deep blued-charcoal mechanical steel for contrast
    const dStMat = new THREE.MeshStandardMaterial({
      color: "#3F3B36",
      roughness: 0.34,
      metalness: 0.86,
      transparent: true,
      opacity: 1,
    });

    // Polished 24k antique gold hardware
    const gMat = new THREE.MeshStandardMaterial({
      color: "#EBC163",
      roughness: 0.18,
      metalness: 0.94,
      transparent: true,
      opacity: 1,
    });

    return {
      stockGeometry: sGeo,
      cheekPieceGeo: cGeo,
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
    triggerGuardGeo,
    walnutTex,
    walnutMat,
    steelMat,
    darkSteelMat,
    goldMat,
  ]);

  return (
    <group>
      {/* Sculpted hand-rubbed walnut stock & raised cheek-piece */}
      <mesh geometry={stockGeometry} material={walnutMat} />
      <mesh geometry={cheekPieceGeo} material={walnutMat} />

      {/* Contoured antique-gold buttplate + brass heel tang */}
      <mesh position={[-2.9, -0.115, 0]} rotation={[0, 0, -0.04]} material={goldMat}>
        <boxGeometry args={[0.055, 0.56, 0.168]} />
      </mesh>
      <mesh position={[-2.78, 0.17, 0]} material={goldMat}>
        <boxGeometry args={[0.24, 0.025, 0.13]} />
      </mesh>

      {/* Cylindrical satin-steel receiver + octagonal front ring */}
      <mesh position={[-0.44, 0.13, 0]} material={steelMat}>
        <boxGeometry args={[1.0, 0.18, 0.185]} />
      </mesh>
      <mesh position={[-0.44, 0.21, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.082, 0.082, 0.98, 28]} />
      </mesh>
      <mesh position={[0.02, 0.21, 0]} rotation={[0, 0, -Math.PI / 2]} material={goldMat}>
        <cylinderGeometry args={[0.09, 0.09, 0.12, 8]} />
      </mesh>

      {/* Dark blued ejection port & recoil lug */}
      <mesh position={[-0.36, 0.18, 0.07]} material={darkSteelMat}>
        <boxGeometry args={[0.4, 0.075, 0.075]} />
      </mesh>
      <mesh position={[0.02, 0.06, 0]} material={goldMat}>
        <cylinderGeometry args={[0.024, 0.024, 0.21, 14]} />
      </mesh>

      {/* Detailed bolt assembly: fluted body, cocking shroud, swept handle, gold sphere */}
      <mesh position={[-0.66, 0.19, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.048, 0.048, 0.62, 24]} />
      </mesh>
      <mesh position={[-0.98, 0.19, 0]} rotation={[0, 0, -Math.PI / 2]} material={darkSteelMat}>
        <cylinderGeometry args={[0.058, 0.054, 0.12, 20]} />
      </mesh>
      <mesh position={[-0.64, 0.15, 0.14]} rotation={[Math.PI / 2, 0, 0.22]} material={steelMat}>
        <cylinderGeometry args={[0.018, 0.022, 0.19, 16]} />
      </mesh>
      <mesh position={[-0.64, 0.135, 0.24]} material={goldMat}>
        <sphereGeometry args={[0.048, 20, 20]} />
      </mesh>

      {/* Stepped tapered satin-steel barrel (chamber -> mid-taper -> muzzle) */}
      <mesh position={[0.35, 0.16, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.062, 0.076, 0.72, 28]} />
      </mesh>
      <mesh position={[1.65, 0.16, 0]} rotation={[0, 0, -Math.PI / 2]} material={steelMat}>
        <cylinderGeometry args={[0.038, 0.06, 2.15, 28]} />
      </mesh>

      {/* Under-barrel steel cleaning rod */}
      <mesh position={[1.82, 0.07, 0]} rotation={[0, 0, -Math.PI / 2]} material={darkSteelMat}>
        <cylinderGeometry args={[0.013, 0.013, 1.35, 12]} />
      </mesh>

      {/* Upper walnut handguard */}
      <mesh position={[0.58, 0.14, 0]} rotation={[0, 0, -Math.PI / 2]} material={walnutMat}>
        <cylinderGeometry args={[0.07, 0.084, 1.56, 20]} />
      </mesh>

      {/* Sculpted burnished-gold barrel bands & nose cap */}
      <mesh position={[0.34, 0.07, 0]} material={goldMat}>
        <boxGeometry args={[0.085, 0.27, 0.21]} />
      </mesh>
      <mesh position={[1.36, 0.06, 0]} material={goldMat}>
        <boxGeometry args={[0.1, 0.25, 0.2]} />
      </mesh>

      {/* Bayonet lug & muzzle collar */}
      <mesh position={[1.88, 0.095, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.2, 0.07, 0.055]} />
      </mesh>
      <mesh position={[2.68, 0.16, 0]} rotation={[0, 0, -Math.PI / 2]} material={goldMat}>
        <cylinderGeometry args={[0.048, 0.048, 0.09, 24]} />
      </mesh>

      {/* Protected front sight hood & golden blade */}
      <mesh position={[2.54, 0.245, 0]} rotation={[0, Math.PI / 2, 0]} material={steelMat}>
        <torusGeometry args={[0.065, 0.012, 12, 24, Math.PI * 1.3]} />
      </mesh>
      <mesh position={[2.54, 0.235, 0]} material={goldMat}>
        <boxGeometry args={[0.075, 0.1, 0.02]} />
      </mesh>

      {/* Rear tangent elevation sight base & leaf */}
      <mesh position={[0.12, 0.26, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.26, 0.06, 0.11]} />
      </mesh>
      <mesh position={[0.14, 0.295, 0]} material={goldMat}>
        <boxGeometry args={[0.18, 0.025, 0.08]} />
      </mesh>

      {/* Hinged magazine floorplate, curved gold trigger guard & steel trigger */}
      <mesh position={[-0.36, -0.18, 0]} material={darkSteelMat}>
        <boxGeometry args={[0.46, 0.04, 0.14]} />
      </mesh>
      <mesh geometry={triggerGuardGeo} material={goldMat} />
      <mesh position={[-0.84, -0.21, 0]} rotation={[0, 0, 0.28]} material={steelMat}>
        <boxGeometry args={[0.022, 0.13, 0.024]} />
      </mesh>

      {/* Antique-gold sling swivels */}
      <mesh position={[-2.24, -0.37, 0]} rotation={[0, Math.PI / 2, 0]} material={goldMat}>
        <torusGeometry args={[0.056, 0.013, 12, 24]} />
      </mesh>
      <mesh position={[1.36, -0.1, 0]} rotation={[0, Math.PI / 2, 0]} material={goldMat}>
        <torusGeometry args={[0.056, 0.013, 12, 24]} />
      </mesh>
    </group>
  );
}
