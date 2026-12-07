"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

const PAGE_SEGMENTS_X = 32;
const PAGE_SEGMENTS_Y = 6;

function getPlayfairFamily(): string {
  if (typeof document === "undefined") return '"Playfair Display", Georgia, serif';
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-playfair")
    .trim();
  return v ? `${v}, Georgia, serif` : '"Playfair Display", Georgia, serif';
}

function paintArchivalPaperBase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  side: "left" | "right"
) {
  // Rich warm cotton rag archival paper
  ctx.fillStyle = "#F4EBDC";
  ctx.fillRect(0, 0, W, H);

  // Subtle organic paper tooth grain
  ctx.fillStyle = "rgba(85, 62, 36, 0.025)";
  for (let y = 0; y < H; y += 5) {
    ctx.fillRect(0, y, W, 1.2);
  }
  ctx.fillStyle = "rgba(255, 252, 245, 0.05)";
  for (let x = 0; x < W; x += 9) {
    ctx.fillRect(x, 0, 1.2, H);
  }

  // Deep realistic spine gutter shadow
  if (side === "right") {
    const gutter = ctx.createLinearGradient(0, 0, W * 0.14, 0);
    gutter.addColorStop(0, "rgba(38, 22, 10, 0.42)");
    gutter.addColorStop(0.38, "rgba(38, 22, 10, 0.12)");
    gutter.addColorStop(1, "rgba(38, 22, 10, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(0, 0, W * 0.14, H);
  } else {
    const gutter = ctx.createLinearGradient(W, 0, W * 0.86, 0);
    gutter.addColorStop(0, "rgba(38, 22, 10, 0.42)");
    gutter.addColorStop(0.38, "rgba(38, 22, 10, 0.12)");
    gutter.addColorStop(1, "rgba(38, 22, 10, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(W * 0.86, 0, W * 0.14, H);
  }

  // Soft outer deckle vignette
  const edge =
    side === "right"
      ? ctx.createLinearGradient(W * 0.92, 0, W, 0)
      : ctx.createLinearGradient(W * 0.08, 0, 0, 0);
  edge.addColorStop(0, "rgba(65, 42, 20, 0)");
  edge.addColorStop(1, "rgba(65, 42, 20, 0.14)");
  ctx.fillStyle = edge;
  ctx.fillRect(side === "right" ? W * 0.92 : 0, 0, W * 0.08, H);
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

// SPREAD 1 — LEFT PAGE: Overarching Comparative Thesis printed in rich ink on paper
function paintThesisLeftPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "left");

  // Subtle engraved terracotta top rule
  ctx.fillStyle = "#C35430";
  ctx.fillRect(110, 145, 110, 4);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#16120F";
  ctx.font = `600 66px ${font}`;
  const afterMain = drawWrappedText(
    ctx,
    "Both poems confront histories the speaker never chose,",
    110,
    210,
    W - 230,
    92
  );

  ctx.fillStyle = "#8C3A1B";
  ctx.font = `italic 600 64px ${font}`;
  const afterSecond = drawWrappedText(
    ctx,
    "with one carried through external lineage (a name, a war, a gun)",
    110,
    afterMain + 36,
    W - 230,
    88
  );

  ctx.fillStyle = "#16120F";
  ctx.font = `500 62px ${font}`;
  drawWrappedText(
    ctx,
    "and the other written into biology itself (skin, freckles, DNA).",
    110,
    afterSecond + 36,
    W - 230,
    86
  );

  // Folio number
  ctx.fillStyle = "rgba(42, 30, 20, 0.55)";
  ctx.font = `italic 34px ${font}`;
  ctx.fillText("II", 110, H - 115);
}

// SPREAD 1 — RIGHT PAGE: Two Sites of Inheritance comparison printed on paper
function paintThesisRightPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "right");

  const x = 145;
  const maxW = W - 255;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  // Poem 1 block
  ctx.fillStyle = "#C35430";
  ctx.font = `italic 700 72px ${font}`;
  ctx.fillText("a lineage", x, 240);

  ctx.fillStyle = "rgba(22, 18, 15, 0.65)";
  ctx.font = `500 36px ${font}`;
  ctx.fillText("page 24", x + 320, 270);

  ctx.fillStyle = "#1B1612";
  ctx.font = `600 44px ${font}`;
  drawWrappedText(ctx, "External, political, active struggle.", x, 355, maxW, 60);

  ctx.fillStyle = "#3A2F27";
  ctx.font = `italic 40px ${font}`;
  drawWrappedText(
    ctx,
    "History carried through a shared name, wartime betrayal, and a grandfather's gun.",
    x,
    435,
    maxW,
    56
  );

  // Engraved brass divider
  ctx.fillStyle = "rgba(180, 128, 42, 0.55)";
  ctx.fillRect(x, 690, maxW, 3);

  // Poem 2 block
  ctx.fillStyle = "#C35430";
  ctx.font = `italic 700 72px ${font}`;
  ctx.fillText("Passed Down", x, 765);

  ctx.fillStyle = "rgba(22, 18, 15, 0.65)";
  ctx.font = `500 36px ${font}`;
  ctx.fillText("page 36", x + 445, 795);

  ctx.fillStyle = "#1B1612";
  ctx.font = `600 44px ${font}`;
  drawWrappedText(ctx, "Internal, bodily, quiet permanence.", x, 880, maxW, 60);

  ctx.fillStyle = "#3A2F27";
  ctx.font = `italic 40px ${font}`;
  drawWrappedText(
    ctx,
    "History etched into skin, freckles, and the double-helix of a body.",
    x,
    960,
    maxW,
    56
  );

  ctx.fillStyle = "rgba(42, 30, 20, 0.55)";
  ctx.font = `italic 34px ${font}`;
  ctx.textAlign = "right";
  ctx.fillText("III", W - 110, H - 115);
}

// SPREAD 2 — LEFT PAGE: Full verified "a lineage" (p. 24) printed in crisp ink on paper
function paintLineagePage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "left");

  const x = 92;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#16120F";
  ctx.font = `italic 700 74px ${font}`;
  ctx.fillText("a lineage", x, 130);

  ctx.fillStyle = "#C35430";
  ctx.fillRect(x, 224, 96, 4);

  const lines: { parts: { t: string; hl?: boolean; gap?: boolean }[] }[] = [
    { parts: [{ t: "i was named after my father", gap: true }, { t: "who was named after his father" }] },
    { parts: [{ t: "who fought a war for his country", gap: true }, { t: "against a place he couldn't" }] },
    {
      parts: [
        { t: "pronounce", gap: true },
        { t: "he held a gun", gap: true },
        { t: "he says he never used", gap: true },
        { t: "the gun", hl: true },
      ],
    },
    {
      parts: [
        { t: "left his hand", hl: true, gap: true },
        { t: "but i don't think it ever left him", hl: true, gap: true },
        { t: "he came back" },
      ],
    },
    {
      parts: [
        { t: "and " },
        { t: "cleaned carpets for white folks", hl: true, gap: true },
        { t: "then moved his family into" },
      ],
    },
    { parts: [{ t: "the same neighborhood as them", gap: true }, { t: "pops still remembers looking" }] },
    {
      parts: [
        { t: "around", gap: true },
        { t: "and seeing no one who looked like him", gap: true },
        { t: "most days" },
      ],
    },
    {
      parts: [
        { t: "i look around and don't see anyone who looks", gap: true },
        { t: "like me", gap: true },
        { t: "most" },
      ],
    },
    {
      parts: [
        { t: "days i am still", gap: true },
        { t: "told i am picking up after white folks", gap: true },
        { t: "i am trying", hl: true },
      ],
    },
    {
      parts: [
        { t: "to disentangle my name from my grandfather's gun", hl: true, gap: true },
        { t: "i am trying" },
      ],
    },
    {
      parts: [
        { t: "to pick it up", gap: true },
        { t: "off the carpet and place it", gap: true },
        { t: "back where it belongs" },
      ],
    },
  ];

  let y = 285;
  const rowGap = 92;
  for (const line of lines) {
    let curX = x;
    for (const part of line.parts) {
      ctx.font = part.hl ? `700 31px ${font}` : `500 31px ${font}`;
      ctx.fillStyle = part.hl ? "#B84214" : "#1D1713";
      ctx.fillText(part.t, curX, y);
      curX += ctx.measureText(part.t).width;
      if (part.gap) curX += 34;
    }
    y += rowGap;
  }

  ctx.fillStyle = "rgba(42, 30, 20, 0.58)";
  ctx.font = `italic 34px ${font}`;
  ctx.fillText("24", x, H - 110);
}

// SPREAD 2 — RIGHT PAGE: Full verified "Passed Down" (p. 36) printed in crisp ink on paper
function paintPassedDownPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "right");

  const x = 148;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#16120F";
  ctx.font = `italic 700 74px ${font}`;
  ctx.fillText("Passed Down", x, 130);

  ctx.fillStyle = "#C35430";
  ctx.fillRect(x, 224, 96, 4);

  const couplets: { lines: { t: string; hl?: boolean }[][] }[] = [
    {
      lines: [
        [{ t: "Sometimes I forget there are freckles" }],
        [{ t: "on my face. It’s the sort of thing where" }],
      ],
    },
    {
      lines: [
        [{ t: "I’m not always proud of my skin" }],
        [{ t: "for being light enough to illuminate the patches" }],
      ],
    },
    {
      lines: [
        [{ t: "of darkness that emerge from beneath it." }],
        [{ t: "A colony of inconsistent color", hl: true }],
      ],
    },
    {
      lines: [
        [{ t: "spread out across this countenance. " }, { t: "The remnants", hl: true }],
        [{ t: "of colonialism in this double-helix", hl: true }],
      ],
    },
    {
      lines: [
        [{ t: "of a body.", hl: true }, { t: " When I was younger I was " }, { t: "ashamed", hl: true }],
        [{ t: "of my mother for the heirloom", hl: true }],
      ],
    },
    {
      lines: [
        [{ t: "of her cheeks", hl: true }, { t: ", always wondering why she" }],
        [{ t: "couldn’t just keep them to herself." }],
      ],
    },
  ];

  let y = 285;
  for (const couplet of couplets) {
    for (const line of couplet.lines) {
      let curX = x;
      for (const seg of line) {
        ctx.font = seg.hl ? `700 37px ${font}` : `500 37px ${font}`;
        ctx.fillStyle = seg.hl ? "#B84214" : "#1D1713";
        ctx.fillText(seg.t, curX, y);
        curX += ctx.measureText(seg.t).width;
      }
      y += 54;
    }
    y += 52;
  }

  ctx.fillStyle = "rgba(42, 30, 20, 0.58)";
  ctx.font = `italic 34px ${font}`;
  ctx.textAlign = "right";
  ctx.fillText("36", W - 105, H - 110);
}

function paintTitlePage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "right");

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#16120F";
  ctx.font = `700 84px ${font}`;
  ctx.fillText("COUNTING", W * 0.52, H * 0.38);
  ctx.fillStyle = "#B84214";
  ctx.font = `italic 700 92px ${font}`;
  ctx.fillText("DESCENT", W * 0.52, H * 0.455);

  ctx.fillStyle = "#C35430";
  ctx.fillRect(W * 0.52 - 75, H * 0.515, 150, 4);

  ctx.fillStyle = "#2A211B";
  ctx.font = `500 44px ${font}`;
  ctx.fillText("Clint Smith", W * 0.52, H * 0.575);
}

function createTerracottaSpineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 1800;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#C35430";
  ctx.fillRect(0, 0, 320, 1800);

  // Woven bookcloth texture
  ctx.fillStyle = "rgba(30, 10, 4, 0.08)";
  for (let y = 0; y < 1800; y += 5) {
    ctx.fillRect(0, y, 320, 1.5);
  }

  ctx.fillStyle = "#F5E7CE";
  ctx.fillRect(28, 160, 264, 5);
  ctx.fillRect(28, 1635, 264, 5);

  ctx.save();
  ctx.translate(160, 900);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FAF3E6";
  ctx.font = '600 50px "Playfair Display", Georgia, serif';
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

  ctx.fillStyle = "#EBE0CC";
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? "rgba(75, 50, 24, 0.22)" : "rgba(255, 250, 240, 0.28)";
    ctx.fillRect(x, 0, 1.2, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Helper to deform a spine-pivoted PlaneGeometry into a realistic curved book page
function bendPageGeometry(
  geo: THREE.PlaneGeometry,
  pageW: number,
  archHeight: number,
  curlTwist: number
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const u = THREE.MathUtils.clamp(vx / pageW, 0, 1);
    // Natural book-spine S-curve + parabolic lift in the middle + delicate corner drag
    const arch = Math.sin(u * Math.PI) * archHeight;
    const cornerDrag = Math.pow(u, 2.2) * (vy * 0.08) * curlTwist;
    pos.setZ(i, arch + cornerDrag);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

export default function BookSculpture() {
  const rootRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const sheet1Ref = useRef<THREE.Group>(null); // Title -> Thesis Left
  const sheet2Ref = useRef<THREE.Group>(null); // Thesis Right -> "a lineage" Left
  const sheet3Ref = useRef<THREE.Group>(null); // "Passed Down" Right (resting right spread)

  const coverTex = useLoader(THREE.TextureLoader, "/images/counting-descent-cover.jpg");

  useMemo(() => {
    coverTex.colorSpace = THREE.SRGBColorSpace;
    coverTex.anisotropy = 16;
    coverTex.needsUpdate = true;
  }, [coverTex]);

  const width = 2.45;
  const height = 3.68;
  const depth = 0.42;
  const boardT = 0.048;
  const pageW = width - 0.14;
  const pageH = height - 0.16;

  const {
    canvases,
    textures,
    geometries,
    materials,
  } = useMemo(() => {
    const makeCanvas = () => {
      const c = document.createElement("canvas");
      c.width = 1280;
      c.height = 1920;
      return c;
    };

    const titleCanvas = makeCanvas();
    const thesisLeftCanvas = makeCanvas();
    const thesisRightCanvas = makeCanvas();
    const lineageCanvas = makeCanvas();
    const passedDownCanvas = makeCanvas();

    paintTitlePage(titleCanvas);
    paintThesisLeftPage(thesisLeftCanvas);
    paintThesisRightPage(thesisRightCanvas);
    paintLineagePage(lineageCanvas);
    paintPassedDownPage(passedDownCanvas);

    const makeTex = (c: HTMLCanvasElement) => {
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 16;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };

    const titleTex = makeTex(titleCanvas);
    const thesisLeftTex = makeTex(thesisLeftCanvas);
    const thesisRightTex = makeTex(thesisRightCanvas);
    const lineageTex = makeTex(lineageCanvas);
    const passedDownTex = makeTex(passedDownCanvas);
    const spineTex = createTerracottaSpineTexture();
    const pageEdgeTex = createPageEdgeTexture();

    // Beveled cloth-wrapped hardcover board geometry (overhangs page block cleanly)
    const boardShape = new THREE.Shape();
    const r = 0.04;
    boardShape.moveTo(0, -height / 2 + r);
    boardShape.lineTo(0, height / 2 - r);
    boardShape.quadraticCurveTo(0, height / 2, r, height / 2);
    boardShape.lineTo(width - r, height / 2);
    boardShape.quadraticCurveTo(width, height / 2, width, height / 2 - r);
    boardShape.lineTo(width, -height / 2 + r);
    boardShape.quadraticCurveTo(width, -height / 2, width - r, -height / 2);
    boardShape.lineTo(r, -height / 2);
    boardShape.quadraticCurveTo(0, -height / 2, 0, -height / 2 + r);

    const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
      depth: boardT,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 4,
    });
    boardGeo.translate(0, 0, -boardT / 2);

    // Deformable double-sided page geometries pivoted along x=0 (spine edge)
    const makePageGeo = (flipX = false) => {
      const g = new THREE.PlaneGeometry(pageW, pageH, PAGE_SEGMENTS_X, PAGE_SEGMENTS_Y);
      g.translate(pageW / 2, 0, 0);
      if (flipX) {
        // Back face UV horizontally mirrored so text reads left-to-right when turned to the left!
        const uv = g.attributes.uv as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) {
          uv.setX(i, 1 - uv.getX(i));
        }
        uv.needsUpdate = true;
      }
      return g;
    };

    const s1FrontGeo = makePageGeo(false);
    const s1BackGeo = makePageGeo(true);
    const s2FrontGeo = makePageGeo(false);
    const s2BackGeo = makePageGeo(true);
    const s3FrontGeo = makePageGeo(false);

    // Flowing bookmark ribbon tucked in the spine gutter
    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, height / 2 - 0.1, 0.04),
      new THREE.Vector3(0.06, -height / 2 + 0.1, 0.06),
      new THREE.Vector3(0.14, -height / 2 - 0.25, 0.08),
      new THREE.Vector3(0.08, -height / 2 - 0.52, 0.02),
    ]);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 28, 0.022, 8, false);
    ribbonGeo.scale(1.5, 1, 0.25);

    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.44,
      metalness: 0.06,
    });

    const terracottaClothMat = new THREE.MeshStandardMaterial({
      color: "#C35430",
      roughness: 0.56,
      metalness: 0.06,
    });

    const endpaperMat = new THREE.MeshStandardMaterial({
      color: "#221813",
      roughness: 0.78,
      metalness: 0.04,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      roughness: 0.48,
      metalness: 0.1,
    });

    const goldBandMat = new THREE.MeshStandardMaterial({
      color: "#E8BF68",
      roughness: 0.22,
      metalness: 0.9,
    });

    const pageEdgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      color: "#EFE5D2",
      roughness: 0.84,
      metalness: 0.02,
    });

    const makePaperMat = (tex: THREE.CanvasTexture, back = false) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.86,
        metalness: 0.01,
        side: back ? THREE.BackSide : THREE.FrontSide,
      });

    return {
      canvases: { titleCanvas, thesisLeftCanvas, thesisRightCanvas, lineageCanvas, passedDownCanvas },
      textures: {
        titleTex,
        thesisLeftTex,
        thesisRightTex,
        lineageTex,
        passedDownTex,
        spineTex,
        pageEdgeTex,
      },
      geometries: {
        boardGeo,
        s1FrontGeo,
        s1BackGeo,
        s2FrontGeo,
        s2BackGeo,
        s3FrontGeo,
        ribbonGeo,
      },
      materials: {
        frontCoverMat,
        terracottaClothMat,
        endpaperMat,
        spineMat,
        goldBandMat,
        pageEdgeMat,
        titleMat: makePaperMat(titleTex, false),
        thesisLeftMat: makePaperMat(thesisLeftTex, true),
        thesisRightMat: makePaperMat(thesisRightTex, false),
        lineageMat: makePaperMat(lineageTex, true),
        passedDownMat: makePaperMat(passedDownTex, false),
        ribbonMat: new THREE.MeshStandardMaterial({
          color: "#E86A17",
          roughness: 0.45,
          metalness: 0.1,
        }),
      },
    };
  }, [coverTex, width, height, boardT, pageW, pageH]);

  // Repaint crisp Playfair Display onto all 5 printed pages once webfont finishes loading
  useEffect(() => {
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!active) return;
        paintTitlePage(canvases.titleCanvas);
        paintThesisLeftPage(canvases.thesisLeftCanvas);
        paintThesisRightPage(canvases.thesisRightCanvas);
        paintLineagePage(canvases.lineageCanvas);
        paintPassedDownPage(canvases.passedDownCanvas);
        textures.titleTex.needsUpdate = true;
        textures.thesisLeftTex.needsUpdate = true;
        textures.thesisRightTex.needsUpdate = true;
        textures.lineageTex.needsUpdate = true;
        textures.passedDownTex.needsUpdate = true;
      });
    }
    return () => {
      active = false;
    };
  }, [canvases, textures]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, geometries, materials]);

  useFrame((state) => {
    const group = rootRef.current;
    if (!group) return;

    const t = state.clock.getElapsedTime();
    const s1 = THREE.MathUtils.clamp(scrollStore.s1, 0, 1);
    const s2 = THREE.MathUtils.clamp(scrollStore.s2, 0, 1);
    const s3 = THREE.MathUtils.clamp(scrollStore.s3, 0, 1);
    const s4 = THREE.MathUtils.clamp(scrollStore.s4, 0, 1);
    const s7 = THREE.MathUtils.clamp(scrollStore.s7, 0, 1);

    // Book stays open & monumental through ALL of Chapter II and 82% of Chapter III,
    // then closes smoothly and spins out before Chapter IV!
    const closePhase = THREE.MathUtils.smoothstep(s3, 0.8, 0.99);
    const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.12);
    const exited = Math.max(closePhase, enter4);
    const return7 = THREE.MathUtils.smoothstep(s7, 0.2, 0.85);

    const visible = exited < 0.99 || return7 > 0.02;
    group.visible = visible;
    if (!visible) return;

    const openIn = THREE.MathUtils.smoothstep(s1, 0.44, 0.94);
    const openAmount = openIn * (1 - closePhase) * (1 - return7);

    let px = 0.12;
    let py = 0.02 + Math.sin(t * 0.9) * 0.05;
    let pz = -0.05;
    let rx = 0.08 + Math.cos(t * 0.55) * 0.015;
    let ry = -0.36;
    let rz = 0.02;
    let sc = 0.96;

    if (return7 > 0.02 && exited >= 0.98) {
      // Quiet poetic return on right side in Chapter VII (clear of right rail)
      px = THREE.MathUtils.lerp(2.4, 0.38, return7);
      py = THREE.MathUtils.lerp(-2.0, -0.05, return7) + Math.sin(t * 0.8) * 0.04;
      pz = THREE.MathUtils.lerp(-2.2, -0.15, return7);
      rx = 0.09;
      ry = -0.42 + Math.sin(t * 0.3) * 0.08;
      rz = -0.02;
      sc = THREE.MathUtils.lerp(0.62, 0.9, return7);
    } else {
      // Chapter I: Smooth 360 spin + dive INTO the open book spread
      const spinPhase = THREE.MathUtils.smoothstep(s1, 0.0, 0.52);
      const divePhase = THREE.MathUtils.smoothstep(s1, 0.38, 1.0);

      // Center spine at x = 0 when fully open (group origin is at the spine!)
      px = THREE.MathUtils.lerp(0.12, 0.0, divePhase);
      py = THREE.MathUtils.lerp(0.02 + Math.sin(t * 0.9) * 0.05, -0.04, divePhase);
      // Framed cleanly inside 1440x900 and 1920x1080 with generous margins on all 4 sides
      pz = THREE.MathUtils.lerp(-0.05, 1.28, divePhase);

      rx = THREE.MathUtils.lerp(0.08, 0.03, divePhase);
      ry = -0.36 + spinPhase * (Math.PI * 2 + 0.36);
      rz = THREE.MathUtils.lerp(0.02, 0.0, divePhase);
      sc = THREE.MathUtils.lerp(0.96, 1.04, divePhase);

      // Gentle breathing tilt while reading Spread 1 (Chapter II) and Spread 2 (Chapter III)
      if (divePhase > 0.95 && closePhase < 0.01) {
        ry = Math.sin(t * 0.28) * 0.02;
        rx = 0.03 + Math.cos(t * 0.24) * 0.01;
        const poemReadZoom = THREE.MathUtils.smoothstep(s3, 0.05, 0.3) * (1 - closePhase);
        pz = THREE.MathUtils.lerp(1.28, 1.44, poemReadZoom);
      }

      // End of Chapter III: Book closes, pulls back, spins smoothly out!
      if (closePhase > 0.001) {
        px = THREE.MathUtils.lerp(0.0, -2.4, closePhase);
        py = THREE.MathUtils.lerp(-0.04, 1.5, closePhase);
        pz = THREE.MathUtils.lerp(1.44, -3.5, closePhase);
        rx = THREE.MathUtils.lerp(0.03, 0.42, closePhase);
        ry = closePhase * Math.PI * 1.4;
        rz = closePhase * -0.2;
        sc = THREE.MathUtils.lerp(1.04, 0.45, closePhase);
      }
    }

    group.position.set(px, py, pz);
    group.rotation.set(rx, ry, rz);
    group.scale.setScalar(sc);

    // Front cover swings cleanly BEHIND the left open pages (-184 deg & shifts Z back to match back cover!)
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = -openAmount * (Math.PI * 1.03);
      frontCoverPivotRef.current.position.z = THREE.MathUtils.lerp(
        depth / 2 - boardT / 2,
        -depth / 2 + boardT / 2,
        openAmount
      );
    }

    // SHEET 1 (Title Page -> Thesis Left Page): flips open cleanly in front of the front cover
    const flip1Raw = THREE.MathUtils.smoothstep(s1, 0.68, 0.98) * (1 - closePhase);
    const flip1 = flip1Raw * flip1Raw * (3 - 2 * flip1Raw);
    if (sheet1Ref.current) {
      sheet1Ref.current.rotation.y = -flip1 * (Math.PI * 0.965);
      sheet1Ref.current.position.z =
        depth / 2 - boardT + THREE.MathUtils.lerp(0.025, 0.035, flip1);
      const arch1 = Math.sin(flip1 * Math.PI) * 0.52 + (1 - flip1 * 2) * openAmount * 0.07;
      const twist1 = Math.sin(flip1 * Math.PI);
      bendPageGeometry(geometries.s1FrontGeo, pageW, arch1, twist1);
      bendPageGeometry(geometries.s1BackGeo, pageW, arch1, twist1);
    }

    // SHEET 2 (Thesis Right Page -> "a lineage" Left Page):
    // Flips cleanly IN FRONT of Sheet 1 when turned to the left!
    const flip2Raw =
      THREE.MathUtils.clamp(
        THREE.MathUtils.smoothstep(s2, 0.66, 0.98) + (s3 > 0.01 ? 1 : 0),
        0,
        1
      ) *
      (1 - closePhase);
    const flip2 = flip2Raw * flip2Raw * (3 - 2 * flip2Raw);
    if (sheet2Ref.current) {
      sheet2Ref.current.rotation.y = -flip2 * (Math.PI * 0.95);
      sheet2Ref.current.position.z =
        depth / 2 - boardT + THREE.MathUtils.lerp(0.01, 0.065, flip2);
      const arch2 = Math.sin(flip2 * Math.PI) * 0.56 + (1 - flip2 * 2) * openAmount * 0.075;
      const twist2 = Math.sin(flip2 * Math.PI);
      bendPageGeometry(geometries.s2FrontGeo, pageW, arch2, twist2);
      bendPageGeometry(geometries.s2BackGeo, pageW, arch2, twist2);
    }

    // SHEET 3 ("Passed Down" Right Page): rests arched on the right side of the open book
    if (sheet3Ref.current) {
      sheet3Ref.current.position.z = depth / 2 - boardT - 0.005;
      bendPageGeometry(geometries.s3FrontGeo, pageW, openAmount * 0.075, 0);
    }
  });

  // Note: Group origin (0,0,0) is placed right at the SPINE so open-book spreads center cleanly!
  return (
    <group ref={rootRef} position={[0.12, 0.02, -0.05]} rotation={[0.08, -0.36, 0.02]}>
      {/* Front cover hinged cleanly at the spine */}
      <group ref={frontCoverPivotRef} position={[0, 0, depth / 2 - boardT / 2]}>
        {/* Beveled terracotta cloth board */}
        <mesh geometry={geometries.boardGeo} material={materials.terracottaClothMat} />
        {/* High-res Counting Descent cover art panel on front face */}
        <mesh position={[width / 2, 0, boardT / 2 + 0.013]} material={materials.frontCoverMat}>
          <planeGeometry args={[width - 0.04, height - 0.04]} />
        </mesh>
        {/* Dark archival endpaper on inside of front cover */}
        <mesh
          position={[width / 2, 0, -boardT / 2 - 0.013]}
          rotation={[0, Math.PI, 0]}
          material={materials.endpaperMat}
        >
          <planeGeometry args={[width - 0.08, height - 0.08]} />
        </mesh>
      </group>

      {/* Back cover board */}
      <group position={[0, 0, -depth / 2 + boardT / 2]}>
        <mesh geometry={geometries.boardGeo} material={materials.terracottaClothMat} />
        <mesh position={[width / 2, 0, boardT / 2 + 0.013]} material={materials.endpaperMat}>
          <planeGeometry args={[width - 0.08, height - 0.08]} />
        </mesh>
      </group>

      {/* Curved terracotta spine + woven gold head-band & tail-band */}
      <mesh
        position={[0, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        material={materials.spineMat}
      >
        <cylinderGeometry
          args={[depth / 2, depth / 2, height, 36, 1, false, -Math.PI / 2, Math.PI]}
        />
      </mesh>
      <mesh position={[0.03, height / 2 - 0.06, 0]} material={materials.goldBandMat}>
        <boxGeometry args={[0.07, 0.035, depth - boardT * 2.2]} />
      </mesh>
      <mesh position={[0.03, -height / 2 + 0.06, 0]} material={materials.goldBandMat}>
        <boxGeometry args={[0.07, 0.035, depth - boardT * 2.2]} />
      </mesh>

      {/* Recessed cream-paper page block thickness */}
      <mesh position={[pageW / 2 + 0.03, 0, -0.025]} material={materials.pageEdgeMat}>
        <boxGeometry args={[pageW, pageH, depth - boardT * 2 - 0.04]} />
      </mesh>

      {/* Flowing burnt-orange silk bookmark ribbon */}
      <mesh geometry={geometries.ribbonGeo} material={materials.ribbonMat} />

      {/* SHEET 1: Front = Title Page, Back = Overarching Thesis (Left Page of Spread 1) */}
      <group ref={sheet1Ref} position={[0.03, 0, 0]}>
        <mesh geometry={geometries.s1FrontGeo} material={materials.titleMat} />
        <mesh
          geometry={geometries.s1BackGeo}
          material={materials.thesisLeftMat}
          position={[0, 0, -0.002]}
        />
      </group>

      {/* SHEET 2: Front = Two Sites of Inheritance (Right Page of Spread 1), Back = "a lineage" (Left Page of Spread 2) */}
      <group ref={sheet2Ref} position={[0.03, 0, 0]}>
        <mesh geometry={geometries.s2FrontGeo} material={materials.thesisRightMat} />
        <mesh
          geometry={geometries.s2BackGeo}
          material={materials.lineageMat}
          position={[0, 0, -0.002]}
        />
      </group>

      {/* SHEET 3: Front = "Passed Down" (Right Page of Spread 2) */}
      <group ref={sheet3Ref} position={[0.03, 0, 0]}>
        <mesh geometry={geometries.s3FrontGeo} material={materials.passedDownMat} />
      </group>
    </group>
  );
}
