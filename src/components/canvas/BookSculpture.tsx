"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

const PAGE_SEGMENTS_X = 40;
const PAGE_SEGMENTS_Y = 8;

function getPlayfairFamily(): string {
  if (typeof document === "undefined") return '"Playfair Display", Georgia, serif';
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-playfair")
    .trim();
  return v ? `${v}, Georgia, serif` : '"Playfair Display", Georgia, serif';
}

// Deterministic pseudo-random noise for tactile cotton-rag paper texture
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

// Procedural cotton-rag paper bump map so raking gallery light catches real paper fibers
function createPaperBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(512, 512);
  const data = img.data;

  for (let y = 0; y < 512; y++) {
    // Subtle laid-paper horizontal chain lines
    const laidRib = Math.sin(y * 0.9) * 8;
    for (let x = 0; x < 512; x++) {
      const idx = (y * 512 + x) * 4;
      const grain = (hash2d(x, y) - 0.5) * 34;
      const coarse = (hash2d(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 26;
      const v = THREE.MathUtils.clamp(128 + grain + coarse + laidRib, 0, 255);
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.needsUpdate = true;
  return tex;
}

// Tactile woven bookcloth bump map for the terracotta hardcover boards
function createClothBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "#9c9c9c" : "#686868";
    ctx.fillRect(0, y, 256, 1.5);
  }
  for (let x = 0; x < 256; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? "rgba(180,180,180,0.45)" : "rgba(70,70,70,0.45)";
    ctx.fillRect(x, 0, 1.5, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 12);
  tex.needsUpdate = true;
  return tex;
}

function paintArchivalPaperBase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  side: "left" | "right"
) {
  // Warm antique cotton-rag stock with subtle age warmth toward outer deckle edges
  const baseGrad = ctx.createRadialGradient(
    side === "right" ? W * 0.56 : W * 0.44,
    H * 0.46,
    W * 0.12,
    W * 0.5,
    H * 0.5,
    H * 0.72
  );
  baseGrad.addColorStop(0, "#F5ECD9");
  baseGrad.addColorStop(0.72, "#EDE0C8");
  baseGrad.addColorStop(1, "#DECDB0");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle laid-paper horizontal texture + fine fiber speckles
  ctx.fillStyle = "rgba(88, 60, 30, 0.035)";
  for (let y = 0; y < H; y += 7) {
    ctx.fillRect(0, y, W, 1.4);
  }
  for (let i = 0; i < 420; i++) {
    const sx = hash2d(i, 17) * W;
    const sy = hash2d(i, 43) * H;
    const r = 0.8 + hash2d(i, 91) * 2.1;
    ctx.fillStyle = i % 3 === 0 ? "rgba(95, 62, 28, 0.075)" : "rgba(255, 250, 240, 0.12)";
    ctx.fillRect(sx, sy, r, r);
  }

  // Deep realistic curved-book spine valley ambient occlusion shadow
  if (side === "right") {
    const gutter = ctx.createLinearGradient(0, 0, W * 0.2, 0);
    gutter.addColorStop(0, "rgba(28, 15, 6, 0.58)");
    gutter.addColorStop(0.24, "rgba(42, 24, 10, 0.24)");
    gutter.addColorStop(0.62, "rgba(58, 36, 16, 0.06)");
    gutter.addColorStop(1, "rgba(58, 36, 16, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(0, 0, W * 0.2, H);
  } else {
    const gutter = ctx.createLinearGradient(W, 0, W * 0.8, 0);
    gutter.addColorStop(0, "rgba(28, 15, 6, 0.58)");
    gutter.addColorStop(0.24, "rgba(42, 24, 10, 0.24)");
    gutter.addColorStop(0.62, "rgba(58, 36, 16, 0.06)");
    gutter.addColorStop(1, "rgba(58, 36, 16, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(W * 0.8, 0, W * 0.2, H);
  }

  // Subtle paper-stack shading on outer fore-edge
  const outer =
    side === "right"
      ? ctx.createLinearGradient(W * 0.91, 0, W, 0)
      : ctx.createLinearGradient(W * 0.09, 0, 0, 0);
  outer.addColorStop(0, "rgba(65, 42, 20, 0)");
  outer.addColorStop(1, "rgba(65, 42, 20, 0.2)");
  ctx.fillStyle = outer;
  ctx.fillRect(side === "right" ? W * 0.91 : 0, 0, W * 0.09, H);

  // Subtle running book header in delicate letterpress ink
  const font = getPlayfairFamily();
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "rgba(60, 40, 22, 0.36)";
  ctx.font = `italic 26px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(
    side === "left" ? "CLINT SMITH" : "COUNTING DESCENT",
    W * 0.5,
    68
  );
  ctx.restore();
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

// SPREAD 1 — LEFT PAGE: Overarching Comparative Thesis in letterpress ink (multiply blend into paper grain!)
function paintThesisLeftPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "left");

  ctx.save();
  ctx.globalCompositeOperation = "multiply";

  ctx.fillStyle = "#A93B16";
  ctx.fillRect(116, 175, 110, 4);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#221A14";
  ctx.font = `600 62px ${font}`;
  const afterMain = drawWrappedText(
    ctx,
    "Both poems confront histories the speaker never chose,",
    116,
    240,
    W - 260,
    88
  );

  ctx.fillStyle = "#9C3714";
  ctx.font = `italic 600 60px ${font}`;
  const afterSecond = drawWrappedText(
    ctx,
    "with one carried through external lineage (a name, a war, a gun)",
    116,
    afterMain + 34,
    W - 260,
    84
  );

  ctx.fillStyle = "#221A14";
  ctx.font = `500 58px ${font}`;
  drawWrappedText(
    ctx,
    "and the other written into biology itself (skin, freckles, DNA).",
    116,
    afterSecond + 34,
    W - 260,
    82
  );

  ctx.fillStyle = "rgba(52, 36, 22, 0.55)";
  ctx.font = `italic 32px ${font}`;
  ctx.fillText("II", 116, H - 108);
  ctx.restore();
}

// SPREAD 1 — RIGHT PAGE: Two Sites of Inheritance
function paintThesisRightPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "right");

  ctx.save();
  ctx.globalCompositeOperation = "multiply";

  const x = 158;
  const maxW = W - 270;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#A93B16";
  ctx.font = `italic 700 68px ${font}`;
  ctx.fillText("a lineage", x, 240);

  ctx.fillStyle = "rgba(38, 28, 20, 0.65)";
  ctx.font = `500 34px ${font}`;
  ctx.fillText("page 24", x + 310, 268);

  ctx.fillStyle = "#221A14";
  ctx.font = `600 42px ${font}`;
  drawWrappedText(ctx, "External, political, active struggle.", x, 348, maxW, 56);

  ctx.fillStyle = "#3E2F24";
  ctx.font = `italic 38px ${font}`;
  drawWrappedText(
    ctx,
    "History carried through a shared name, wartime betrayal, and a grandfather's gun.",
    x,
    425,
    maxW,
    54
  );

  ctx.fillStyle = "rgba(160, 108, 36, 0.52)";
  ctx.fillRect(x, 690, maxW, 3);

  ctx.fillStyle = "#A93B16";
  ctx.font = `italic 700 68px ${font}`;
  ctx.fillText("Passed Down", x, 765);

  ctx.fillStyle = "rgba(38, 28, 20, 0.65)";
  ctx.font = `500 34px ${font}`;
  ctx.fillText("page 36", x + 430, 793);

  ctx.fillStyle = "#221A14";
  ctx.font = `600 42px ${font}`;
  drawWrappedText(ctx, "Internal, bodily, quiet permanence.", x, 873, maxW, 56);

  ctx.fillStyle = "#3E2F24";
  ctx.font = `italic 38px ${font}`;
  drawWrappedText(
    ctx,
    "History etched into skin, freckles, and the double-helix of a body.",
    x,
    950,
    maxW,
    54
  );

  ctx.fillStyle = "rgba(52, 36, 22, 0.55)";
  ctx.font = `italic 32px ${font}`;
  ctx.textAlign = "right";
  ctx.fillText("III", W - 116, H - 108);
  ctx.restore();
}

// SPREAD 2 — LEFT PAGE: Full verified "a lineage" (p. 24)
function paintLineagePage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "left");

  ctx.save();
  ctx.globalCompositeOperation = "multiply";

  const x = 96;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#221A14";
  ctx.font = `italic 700 70px ${font}`;
  ctx.fillText("a lineage", x, 165);

  ctx.fillStyle = "#A93B16";
  ctx.fillRect(x, 256, 92, 4);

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

  let y = 315;
  const rowGap = 90;
  for (const line of lines) {
    let curX = x;
    for (const part of line.parts) {
      ctx.font = part.hl ? `700 30px ${font}` : `500 30px ${font}`;
      ctx.fillStyle = part.hl ? "#A83610" : "#241B15";
      ctx.fillText(part.t, curX, y);
      curX += ctx.measureText(part.t).width;
      if (part.gap) curX += 32;
    }
    y += rowGap;
  }

  ctx.fillStyle = "rgba(52, 36, 22, 0.58)";
  ctx.font = `italic 32px ${font}`;
  ctx.fillText("24", x, H - 108);
  ctx.restore();
}

// SPREAD 2 — RIGHT PAGE: Full verified "Passed Down" (p. 36)
function paintPassedDownPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "right");

  ctx.save();
  ctx.globalCompositeOperation = "multiply";

  const x = 158;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#221A14";
  ctx.font = `italic 700 70px ${font}`;
  ctx.fillText("Passed Down", x, 165);

  ctx.fillStyle = "#A93B16";
  ctx.fillRect(x, 256, 92, 4);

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

  let y = 315;
  for (const couplet of couplets) {
    for (const line of couplet.lines) {
      let curX = x;
      for (const seg of line) {
        ctx.font = seg.hl ? `700 35px ${font}` : `500 35px ${font}`;
        ctx.fillStyle = seg.hl ? "#A83610" : "#241B15";
        ctx.fillText(seg.t, curX, y);
        curX += ctx.measureText(seg.t).width;
      }
      y += 52;
    }
    y += 48;
  }

  ctx.fillStyle = "rgba(52, 36, 22, 0.58)";
  ctx.font = `italic 32px ${font}`;
  ctx.textAlign = "right";
  ctx.fillText("36", W - 110, H - 108);
  ctx.restore();
}

function paintTitlePage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "right");

  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#221A14";
  ctx.font = `700 80px ${font}`;
  ctx.fillText("COUNTING", W * 0.54, H * 0.38);
  ctx.fillStyle = "#A83610";
  ctx.font = `italic 700 88px ${font}`;
  ctx.fillText("DESCENT", W * 0.54, H * 0.455);

  ctx.fillStyle = "#A93B16";
  ctx.fillRect(W * 0.54 - 75, H * 0.515, 150, 4);

  ctx.fillStyle = "#2F241C";
  ctx.font = `500 42px ${font}`;
  ctx.fillText("Clint Smith", W * 0.54, H * 0.575);
  ctx.restore();
}

function paintInterleafPage(canvas: HTMLCanvasElement, side: "left" | "right") {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  paintArchivalPaperBase(ctx, canvas.width, canvas.height, side);
}

function createTerracottaSpineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 1800;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#C35430";
  ctx.fillRect(0, 0, 320, 1800);

  ctx.fillStyle = "rgba(30, 10, 4, 0.09)";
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
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#E6D7BE";
  ctx.fillRect(0, 0, 512, 512);

  // Fine stacked signatures of 150+ pages
  for (let x = 0; x < 512; x += 3) {
    const isSignature = x % 24 === 0;
    ctx.fillStyle = isSignature
      ? "rgba(62, 38, 16, 0.34)"
      : x % 6 === 0
        ? "rgba(85, 58, 28, 0.16)"
        : "rgba(255, 250, 238, 0.25)";
    ctx.fillRect(x, 0, isSignature ? 1.8 : 1.1, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// Builds a sculpted 3D arched page-block wedge so open left/right stacks have real physical thickness & page striations!
function createArchedStackGeometry(pageW: number, pageH: number, thickness: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(pageW, 0);
  shape.lineTo(pageW, thickness * 0.72);
  // Natural arched upper curve rising smoothly out of the spine gutter
  shape.bezierCurveTo(
    pageW * 0.65,
    thickness * 1.38,
    pageW * 0.22,
    thickness * 1.48,
    0,
    thickness * 0.32
  );
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: pageH,
    bevelEnabled: false,
    curveSegments: 24,
  });
  // Orient so X = page width, Y = page height, Z = arch thickness
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -pageH / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

// Realistic curved open-book page deformation with deep spine dip + smooth arch + turning curl
function bendOpenBookPage(
  geo: THREE.PlaneGeometry,
  pageW: number,
  openAmount: number,
  flipProgress: number
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const sinFlip = Math.sin(flipProgress * Math.PI);
  // Smooth flip sign: +1 when resting on right side, -1 when resting on left side so arch always curves TOWARD viewer!
  const restingSign = 1 - 2 * flipProgress;
  const turnLift = sinFlip * 0.58 * openAmount;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const u = THREE.MathUtils.clamp(vx / pageW, 0, 1);

    // Authentic open-book spine valley: dips sharply at u=0..0.15, arches up at u=0.45, settles gently at u=1
    const spineArch = Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.165 * openAmount * restingSign;
    const dynamicCurl = Math.sin(u * Math.PI) * turnLift;
    // Delicate upper-corner lag while turning a physical paper sheet
    const cornerDrag = Math.pow(u, 2.2) * (vy * 0.09) * sinFlip;

    pos.setZ(i, spineArch + dynamicCurl + cornerDrag);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

export default function BookSculpture() {
  const rootRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const leftStackRef = useRef<THREE.Mesh>(null);
  const rightStackRef = useRef<THREE.Mesh>(null);
  const sheet1Ref = useRef<THREE.Group>(null);
  const flutterARef = useRef<THREE.Mesh>(null);
  const sheet2Ref = useRef<THREE.Group>(null);
  const sheet3Ref = useRef<THREE.Group>(null);

  const coverTex = useLoader(THREE.TextureLoader, "/images/counting-descent-cover.jpg");

  useMemo(() => {
    coverTex.colorSpace = THREE.SRGBColorSpace;
    coverTex.anisotropy = 16;
    coverTex.needsUpdate = true;
  }, [coverTex]);

  const width = 2.48;
  const height = 3.72;
  const depth = 0.44;
  const boardT = 0.05;
  // Classic hardcover overhang: paper block is recessed inside the boards on top, bottom, and fore-edge
  const pageW = width - 0.16;
  const pageH = height - 0.18;

  const { canvases, textures, geometries, materials } = useMemo(() => {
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
    const interleafCanvas = makeCanvas();

    paintTitlePage(titleCanvas);
    paintThesisLeftPage(thesisLeftCanvas);
    paintThesisRightPage(thesisRightCanvas);
    paintLineagePage(lineageCanvas);
    paintPassedDownPage(passedDownCanvas);
    paintInterleafPage(interleafCanvas, "right");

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
    const interleafTex = makeTex(interleafCanvas);
    const paperBumpTex = createPaperBumpTexture();
    const clothBumpTex = createClothBumpTexture();
    const spineTex = createTerracottaSpineTexture();
    const pageEdgeTex = createPageEdgeTexture();

    // Beveled cloth-wrapped hardcover board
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
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 5,
    });
    boardGeo.translate(0, 0, -boardT / 2);

    // Sculpted arched page-block stacks for left & right sides of the open book
    const rightStackGeo = createArchedStackGeometry(pageW, pageH, 0.16);
    const leftStackGeo = createArchedStackGeometry(pageW, pageH, 0.14);

    const makePageGeo = (flipX = false) => {
      const g = new THREE.PlaneGeometry(pageW, pageH, PAGE_SEGMENTS_X, PAGE_SEGMENTS_Y);
      g.translate(pageW / 2, 0, 0);
      if (flipX) {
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
    const flutterGeo = makePageGeo(false);
    const s2FrontGeo = makePageGeo(false);
    const s2BackGeo = makePageGeo(true);
    const s3FrontGeo = makePageGeo(false);

    // Flowing woven terracotta-gold silk ribbon bookmark running down the spine gutter
    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, height / 2 - 0.1, 0.08),
      new THREE.Vector3(0.03, 0.0, 0.12),
      new THREE.Vector3(0.06, -height / 2 + 0.05, 0.11),
      new THREE.Vector3(0.16, -height / 2 - 0.28, 0.16),
      new THREE.Vector3(0.08, -height / 2 - 0.58, 0.08),
    ]);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 32, 0.024, 8, false);
    ribbonGeo.scale(1.6, 1, 0.22);

    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      bumpMap: clothBumpTex,
      bumpScale: 0.008,
      roughness: 0.5,
      metalness: 0.06,
    });

    const terracottaClothMat = new THREE.MeshStandardMaterial({
      color: "#C35430",
      bumpMap: clothBumpTex,
      bumpScale: 0.012,
      roughness: 0.62,
      metalness: 0.05,
    });

    const endpaperMat = new THREE.MeshStandardMaterial({
      color: "#241913",
      bumpMap: paperBumpTex,
      bumpScale: 0.01,
      roughness: 0.85,
      metalness: 0.02,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      bumpMap: clothBumpTex,
      bumpScale: 0.01,
      roughness: 0.54,
      metalness: 0.08,
    });

    const goldBandMat = new THREE.MeshStandardMaterial({
      color: "#E8BF68",
      roughness: 0.24,
      metalness: 0.9,
    });

    const pageEdgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      color: "#EFE2CC",
      roughness: 0.88,
      metalness: 0.02,
    });

    const makePaperMat = (tex: THREE.CanvasTexture, side: THREE.Side) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        bumpMap: paperBumpTex,
        bumpScale: 0.022,
        roughness: 0.9,
        metalness: 0.01,
        side,
      });

    return {
      canvases: {
        titleCanvas,
        thesisLeftCanvas,
        thesisRightCanvas,
        lineageCanvas,
        passedDownCanvas,
        interleafCanvas,
      },
      textures: {
        titleTex,
        thesisLeftTex,
        thesisRightTex,
        lineageTex,
        passedDownTex,
        interleafTex,
        paperBumpTex,
        clothBumpTex,
        spineTex,
        pageEdgeTex,
      },
      geometries: {
        boardGeo,
        rightStackGeo,
        leftStackGeo,
        s1FrontGeo,
        s1BackGeo,
        flutterGeo,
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
        titleMat: makePaperMat(titleTex, THREE.FrontSide),
        thesisLeftMat: makePaperMat(thesisLeftTex, THREE.BackSide),
        interleafMat: makePaperMat(interleafTex, THREE.DoubleSide),
        thesisRightMat: makePaperMat(thesisRightTex, THREE.FrontSide),
        lineageMat: makePaperMat(lineageTex, THREE.BackSide),
        passedDownMat: makePaperMat(passedDownTex, THREE.FrontSide),
        ribbonMat: new THREE.MeshStandardMaterial({
          color: "#E86A17",
          roughness: 0.42,
          metalness: 0.12,
        }),
      },
    };
  }, [coverTex, width, height, boardT, pageW, pageH]);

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
        paintInterleafPage(canvases.interleafCanvas, "right");
        textures.titleTex.needsUpdate = true;
        textures.thesisLeftTex.needsUpdate = true;
        textures.thesisRightTex.needsUpdate = true;
        textures.lineageTex.needsUpdate = true;
        textures.passedDownTex.needsUpdate = true;
        textures.interleafTex.needsUpdate = true;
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
    const s10 = THREE.MathUtils.clamp(scrollStore.s10, 0, 1);

    // Book stays open through ALL of Chapters II & III, closes & spins out at end of III,
    // and returns gracefully in Chapter X (Closing Synthesis)
    const closePhase = THREE.MathUtils.smoothstep(s3, 0.78, 0.99);
    const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.12);
    const exited = Math.max(closePhase, enter4);
    const return10 = THREE.MathUtils.smoothstep(s10, 0.12, 0.72);

    const visible = exited < 0.99 || return10 > 0.02;
    group.visible = visible;
    if (!visible) return;

    const openIn = THREE.MathUtils.smoothstep(s1, 0.42, 0.92);
    const openAmount = openIn * (1 - closePhase) * (1 - return10);

    let px = 0.15;
    let py = 0.02 + Math.sin(t * 0.85) * 0.05;
    let pz = -0.1;
    let rx = 0.08 + Math.cos(t * 0.5) * 0.015;
    let ry = -0.38;
    let rz = 0.02;
    let sc = 0.94;

    if (return10 > 0.02 && exited >= 0.98) {
      px = THREE.MathUtils.lerp(2.6, 0.36, return10);
      py = THREE.MathUtils.lerp(-1.8, -0.04, return10) + Math.sin(t * 0.8) * 0.04;
      pz = THREE.MathUtils.lerp(-2.2, -0.2, return10);
      rx = 0.1;
      ry = -0.44 + Math.sin(t * 0.3) * 0.08;
      rz = -0.02;
      sc = THREE.MathUtils.lerp(0.65, 0.9, return10);
    } else {
      const spinPhase = THREE.MathUtils.smoothstep(s1, 0.0, 0.52);
      const divePhase = THREE.MathUtils.smoothstep(s1, 0.38, 1.0);

      // Center the spine at x=0 and tilt at a tactile 3/4 reading angle (rotX ~ 0.15)
      // so the viewer physically sees the arched page stacks, overhanging terracotta boards, and spine valley!
      px = THREE.MathUtils.lerp(0.15, 0.0, divePhase);
      py = THREE.MathUtils.lerp(0.02 + Math.sin(t * 0.85) * 0.05, -0.06, divePhase);
      pz = THREE.MathUtils.lerp(-0.1, 0.86, divePhase);

      rx = THREE.MathUtils.lerp(0.08, 0.15, divePhase);
      ry = -0.38 + spinPhase * (Math.PI * 2 + 0.38);
      rz = THREE.MathUtils.lerp(0.02, 0.0, divePhase);
      sc = THREE.MathUtils.lerp(0.94, 0.98, divePhase);

      if (divePhase > 0.95 && closePhase < 0.01) {
        ry = Math.sin(t * 0.25) * 0.028;
        rx = 0.15 + Math.cos(t * 0.22) * 0.012;
        const poemZoom = THREE.MathUtils.smoothstep(s3, 0.05, 0.28) * (1 - closePhase);
        pz = THREE.MathUtils.lerp(0.86, 1.02, poemZoom);
      }

      if (closePhase > 0.001) {
        px = THREE.MathUtils.lerp(0.0, -2.6, closePhase);
        py = THREE.MathUtils.lerp(-0.06, 1.5, closePhase);
        pz = THREE.MathUtils.lerp(1.02, -3.5, closePhase);
        rx = THREE.MathUtils.lerp(0.15, 0.42, closePhase);
        ry = closePhase * Math.PI * 1.45;
        rz = closePhase * -0.2;
        sc = THREE.MathUtils.lerp(0.98, 0.44, closePhase);
      }
    }

    group.position.set(px, py, pz);
    group.rotation.set(rx, ry, rz);
    group.scale.setScalar(sc);

    // Front cover swings cleanly BEHIND the left arched page stack
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = -openAmount * (Math.PI * 1.04);
      frontCoverPivotRef.current.position.z = THREE.MathUtils.lerp(
        depth / 2 - boardT / 2,
        -depth / 2 + boardT / 2,
        openAmount
      );
    }

    // Left & Right arched page-block stacks reveal cleanly as the book opens
    if (leftStackRef.current) {
      leftStackRef.current.visible = openAmount > 0.15;
      leftStackRef.current.scale.set(1, 1, Math.max(0.01, openAmount));
      leftStackRef.current.rotation.y = -Math.PI;
    }
    if (rightStackRef.current) {
      rightStackRef.current.scale.set(1, 1, THREE.MathUtils.lerp(1.6, 1.0, openAmount));
    }

    // SHEET 1 (Title Page -> Thesis Left Page)
    const flip1Raw = THREE.MathUtils.smoothstep(s1, 0.64, 0.96) * (1 - closePhase);
    const flip1 = flip1Raw * flip1Raw * (3 - 2 * flip1Raw);
    if (sheet1Ref.current) {
      sheet1Ref.current.rotation.y = -flip1 * (Math.PI * 0.97);
      sheet1Ref.current.position.z =
        THREE.MathUtils.lerp(0.12, 0.04, flip1) * openAmount + (1 - openAmount) * 0.14;
      bendOpenBookPage(geometries.s1FrontGeo, pageW, openAmount, flip1);
      bendOpenBookPage(geometries.s1BackGeo, pageW, openAmount, flip1);
    }

    // FLUTTER INTERLEAF SHEET (sweeps dynamically ahead of Sheet 2 for rich multi-page flip feel!)
    const flutterRaw =
      THREE.MathUtils.clamp(
        THREE.MathUtils.smoothstep(s2, 0.56, 0.88) + (s3 > 0.01 ? 1 : 0),
        0,
        1
      ) *
      (1 - closePhase);
    const flutter = flutterRaw * flutterRaw * (3 - 2 * flutterRaw);
    if (flutterARef.current) {
      flutterARef.current.visible = flutter > 0.01 && flutter < 0.99;
      flutterARef.current.rotation.y = -flutter * (Math.PI * 0.96);
      flutterARef.current.position.z = 0.085 * openAmount;
      bendOpenBookPage(geometries.flutterGeo, pageW, openAmount, flutter);
    }

    // SHEET 2 (Thesis Right Page -> "a lineage" Left Page)
    const flip2Raw =
      THREE.MathUtils.clamp(
        THREE.MathUtils.smoothstep(s2, 0.64, 0.98) + (s3 > 0.01 ? 1 : 0),
        0,
        1
      ) *
      (1 - closePhase);
    const flip2 = flip2Raw * flip2Raw * (3 - 2 * flip2Raw);
    if (sheet2Ref.current) {
      sheet2Ref.current.rotation.y = -flip2 * (Math.PI * 0.96);
      sheet2Ref.current.position.z = THREE.MathUtils.lerp(0.08, 0.072, flip2) * openAmount + (1 - openAmount) * 0.12;
      bendOpenBookPage(geometries.s2FrontGeo, pageW, openAmount, flip2);
      bendOpenBookPage(geometries.s2BackGeo, pageW, openAmount, flip2);
    }

    // SHEET 3 ("Passed Down" Right Page resting atop the right arched page stack)
    if (sheet3Ref.current) {
      sheet3Ref.current.position.z = 0.055 * openAmount + (1 - openAmount) * 0.1;
      bendOpenBookPage(geometries.s3FrontGeo, pageW, openAmount, 0);
    }
  });

  return (
    <group ref={rootRef} position={[0.15, 0.02, -0.1]} rotation={[0.08, -0.38, 0.02]}>
      {/* Front cover board hinged cleanly at the spine */}
      <group ref={frontCoverPivotRef} position={[0, 0, depth / 2 - boardT / 2]}>
        <mesh geometry={geometries.boardGeo} material={materials.terracottaClothMat} />
        <mesh position={[width / 2, 0, boardT / 2 + 0.015]} material={materials.frontCoverMat}>
          <planeGeometry args={[width - 0.04, height - 0.04]} />
        </mesh>
        <mesh
          position={[width / 2, 0, -boardT / 2 - 0.015]}
          rotation={[0, Math.PI, 0]}
          material={materials.endpaperMat}
        >
          <planeGeometry args={[width - 0.08, height - 0.08]} />
        </mesh>
      </group>

      {/* Back cover board */}
      <group position={[0, 0, -depth / 2 + boardT / 2]}>
        <mesh geometry={geometries.boardGeo} material={materials.terracottaClothMat} />
        <mesh position={[width / 2, 0, boardT / 2 + 0.015]} material={materials.endpaperMat}>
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
      <mesh position={[0.03, height / 2 - 0.065, 0]} material={materials.goldBandMat}>
        <boxGeometry args={[0.08, 0.04, depth - boardT * 2.1]} />
      </mesh>
      <mesh position={[0.03, -height / 2 + 0.065, 0]} material={materials.goldBandMat}>
        <boxGeometry args={[0.08, 0.04, depth - boardT * 2.1]} />
      </mesh>

      {/* Sculpted 3D Arched Page-Block Stacks (left & right fanned signatures!) */}
      <mesh
        ref={rightStackRef}
        position={[0.02, 0, -depth / 2 + boardT + 0.01]}
        geometry={geometries.rightStackGeo}
        material={materials.pageEdgeMat}
      />
      <mesh
        ref={leftStackRef}
        position={[-0.02, 0, -depth / 2 + boardT + 0.01]}
        geometry={geometries.leftStackGeo}
        material={materials.pageEdgeMat}
      />

      {/* Flowing burnt-orange silk bookmark ribbon */}
      <mesh geometry={geometries.ribbonGeo} material={materials.ribbonMat} />

      {/* SHEET 1: Front = Title Page, Back = Overarching Thesis (Left Page of Spread 1) */}
      <group ref={sheet1Ref} position={[0.02, 0, 0]}>
        <mesh geometry={geometries.s1FrontGeo} material={materials.titleMat} />
        <mesh
          geometry={geometries.s1BackGeo}
          material={materials.thesisLeftMat}
          position={[0, 0, -0.002]}
        />
      </group>

      {/* FLUTTER INTERLEAF SHEET (adds multi-page physical ripple during spread turn!) */}
      <mesh
        ref={flutterARef}
        position={[0.02, 0, 0]}
        geometry={geometries.flutterGeo}
        material={materials.interleafMat}
        visible={false}
      />

      {/* SHEET 2: Front = Two Sites of Inheritance (Right Spread 1), Back = "a lineage" (Left Spread 2) */}
      <group ref={sheet2Ref} position={[0.02, 0, 0]}>
        <mesh geometry={geometries.s2FrontGeo} material={materials.thesisRightMat} />
        <mesh
          geometry={geometries.s2BackGeo}
          material={materials.lineageMat}
          position={[0, 0, -0.002]}
        />
      </group>

      {/* SHEET 3: Front = "Passed Down" (Right Page of Spread 2) */}
      <group ref={sheet3Ref} position={[0.02, 0, 0]}>
        <mesh geometry={geometries.s3FrontGeo} material={materials.passedDownMat} />
      </group>
    </group>
  );
}
