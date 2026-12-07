"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Optional GLB drop-in hook:
// To swap the procedural rifle for a custom GLB model, place your file at
// public/models/rifle.glb, uncomment useGLTF below, and render <primitive object={scene} />.
// import { useGLTF } from "@react-three/drei";

interface RifleSculptureProps {
  opacity?: number;
}

export default function RifleSculpture({ opacity = 1 }: RifleSculptureProps) {
  const {
    stockGeometry,
    stockEdges,
    receiverGeo,
    receiverEdges,
    triggerGuardGeo,
    obsidianMat,
    brassMat,
    wireMat,
  } = useMemo(() => {
    // Sculpted vintage wartime rifle stock + forend silhouette (M1903 / M1 Garand inspired)
    const shape = new THREE.Shape();
    shape.moveTo(-2.75, -0.34); // buttstock toe
    shape.lineTo(-2.78, 0.14); // buttstock heel
    shape.quadraticCurveTo(-2.1, 0.14, -1.55, 0.02); // comb
    shape.quadraticCurveTo(-1.28, -0.05, -1.05, 0.06); // wrist top
    shape.lineTo(0.85, 0.06); // forend top
    shape.lineTo(1.22, 0.02); // nose cap top
    shape.lineTo(1.22, -0.09); // nose cap bottom
    shape.lineTo(0.42, -0.13); // forend underside
    shape.lineTo(-0.92, -0.15); // magazine belly
    shape.quadraticCurveTo(-1.26, -0.18, -1.48, -0.22); // grip underside
    shape.quadraticCurveTo(-2.1, -0.29, -2.75, -0.34); // lower buttstock

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 4,
      curveSegments: 16,
    };

    const sGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    sGeo.translate(0, 0, -0.055);
    sGeo.computeVertexNormals();

    const sEdges = new THREE.EdgesGeometry(sGeo, 22);

    // Chamfered steel receiver
    const rGeo = new THREE.BoxGeometry(0.92, 0.17, 0.16);
    const rEdges = new THREE.EdgesGeometry(rGeo, 22);

    // Curved trigger guard
    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, -0.13, 0),
      new THREE.Vector3(-0.72, -0.29, 0),
      new THREE.Vector3(-0.96, -0.31, 0),
      new THREE.Vector3(-1.12, -0.17, 0),
    ]);
    const tgGeo = new THREE.TubeGeometry(guardCurve, 20, 0.015, 8, false);

    // Deep matte obsidian-gunmetal material
    const obsMat = new THREE.MeshStandardMaterial({
      color: "#141312",
      roughness: 0.42,
      metalness: 0.78,
      transparent: true,
      opacity: 1,
    });

    // Burnished antique-gold hardware material
    const bMat = new THREE.MeshStandardMaterial({
      color: "#D4A853",
      roughness: 0.28,
      metalness: 0.88,
      transparent: true,
      opacity: 1,
    });

    // Fine golden architectural edge wireframe
    const wMat = new THREE.LineBasicMaterial({
      color: "#D4A853",
      transparent: true,
      opacity: 0.45,
    });

    return {
      stockGeometry: sGeo,
      stockEdges: sEdges,
      receiverGeo: rGeo,
      receiverEdges: rEdges,
      triggerGuardGeo: tgGeo,
      obsidianMat: obsMat,
      brassMat: bMat,
      wireMat: wMat,
    };
  }, []);

  // Update opacity without re-allocating materials
  useMemo(() => {
    obsidianMat.opacity = opacity;
    brassMat.opacity = opacity;
    wireMat.opacity = 0.45 * opacity;
  }, [opacity, obsidianMat, brassMat, wireMat]);

  useEffect(() => {
    return () => {
      stockGeometry.dispose();
      stockEdges.dispose();
      receiverGeo.dispose();
      receiverEdges.dispose();
      triggerGuardGeo.dispose();
      obsidianMat.dispose();
      brassMat.dispose();
      wireMat.dispose();
    };
  }, [
    stockGeometry,
    stockEdges,
    receiverGeo,
    receiverEdges,
    triggerGuardGeo,
    obsidianMat,
    brassMat,
    wireMat,
  ]);

  return (
    <group>
      {/* Sculpted obsidian stock & forend */}
      <mesh geometry={stockGeometry} material={obsidianMat} />
      <lineSegments geometry={stockEdges} material={wireMat} />

      {/* Buttplate in antique gold */}
      <mesh position={[-2.78, -0.1, 0]} rotation={[0, 0, -0.05]} material={brassMat}>
        <boxGeometry args={[0.04, 0.48, 0.14]} />
      </mesh>

      {/* Chamfered steel receiver */}
      <mesh position={[-0.45, 0.11, 0]} geometry={receiverGeo} material={obsidianMat} />
      <lineSegments position={[-0.45, 0.11, 0]} geometry={receiverEdges} material={wireMat} />

      {/* Bolt handle & spherical knob */}
      <mesh position={[-0.58, 0.14, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
        <cylinderGeometry args={[0.016, 0.016, 0.14, 12]} />
      </mesh>
      <mesh position={[-0.58, 0.14, 0.2]} material={brassMat}>
        <sphereGeometry args={[0.036, 14, 14]} />
      </mesh>

      {/* Tapered elongated barrel */}
      <mesh position={[1.15, 0.135, 0]} rotation={[0, 0, -Math.PI / 2]} material={obsidianMat}>
        <cylinderGeometry args={[0.034, 0.052, 2.55, 20]} />
      </mesh>

      {/* Subtle top handguard ridge */}
      <mesh position={[0.45, 0.115, 0]} rotation={[0, 0, -Math.PI / 2]} material={obsidianMat}>
        <cylinderGeometry args={[0.058, 0.068, 1.35, 12]} />
      </mesh>

      {/* Antique-gold barrel bands */}
      <mesh position={[0.25, 0.06, 0]} material={brassMat}>
        <boxGeometry args={[0.065, 0.23, 0.175]} />
      </mesh>
      <mesh position={[1.15, 0.05, 0]} material={brassMat}>
        <boxGeometry args={[0.07, 0.21, 0.165]} />
      </mesh>

      {/* Muzzle crown & front sight blade */}
      <mesh position={[2.4, 0.135, 0]} rotation={[0, 0, -Math.PI / 2]} material={brassMat}>
        <cylinderGeometry args={[0.042, 0.042, 0.07, 16]} />
      </mesh>
      <mesh position={[2.3, 0.215, 0]} material={brassMat}>
        <boxGeometry args={[0.09, 0.11, 0.022]} />
      </mesh>

      {/* Rear aperture sight */}
      <mesh position={[-0.82, 0.22, 0]} material={brassMat}>
        <boxGeometry args={[0.1, 0.07, 0.1]} />
      </mesh>

      {/* Curved trigger guard & trigger */}
      <mesh geometry={triggerGuardGeo} material={brassMat} />
      <mesh position={[-0.86, -0.19, 0]} rotation={[0, 0, 0.25]} material={brassMat}>
        <boxGeometry args={[0.018, 0.11, 0.018]} />
      </mesh>

      {/* Sling swivels */}
      <mesh position={[-2.15, -0.32, 0]} rotation={[0, Math.PI / 2, 0]} material={brassMat}>
        <torusGeometry args={[0.045, 0.01, 8, 16]} />
      </mesh>
      <mesh position={[1.15, -0.09, 0]} rotation={[0, Math.PI / 2, 0]} material={brassMat}>
        <torusGeometry args={[0.045, 0.01, 8, 16]} />
      </mesh>
    </group>
  );
}
