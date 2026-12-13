"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { canvasToDataTexture } from "@/lib/canvasTexture";
import { scrollStore, smoothScroll } from "@/lib/scrollStore";

const PAGE_SEGMENTS_X = 44;
const PAGE_SEGMENTS_Y = 12;

function getPlayfairFamily(): string {
  if (typeof document === "undefined") return '"Playfair Display", Georgia, serif';
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-playfair")
    .trim();
  return v ? `${v}, Georgia, serif` : '"Playfair Display", Georgia, serif';
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function createPaperNormalAndRoughness(): {
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
} {
  const size = 256;
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const laidLine = Math.sin(y * 0.85) * 0.18 + (y % 48 === 0 ? -0.14 : 0);
    for (let x = 0; x < size; x++) {
      const fine = (hash2d(x, y) - 0.5) * 0.42;
      const mid = (hash2d(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 0.36;
      heightField[y * size + x] = fine + mid + laidLine;
    }
  }

  const nData = new Uint8Array(size * size * 4);
  const rData = new Uint8Array(size * size * 4);

  const strength = 2.1;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dX = (heightField[y * size + xp] - heightField[y * size + xm]) * strength;
      const dY = (heightField[yp * size + x] - heightField[ym * size + x]) * strength;

      const len = Math.sqrt(dX * dX + dY * dY + 1.0);
      const idx = (y * size + x) * 4;
      nData[idx] = Math.round(((-dX / len) * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round(((-dY / len) * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;

      const rough = THREE.MathUtils.clamp(220 + heightField[y * size + x] * 24, 185, 250);
      rData[idx] = rough;
      rData[idx + 1] = rough;
      rData[idx + 2] = rough;
      rData[idx + 3] = 255;
    }
  }

  const normalMap = new THREE.DataTexture(nData, size, size, THREE.RGBAFormat);
  normalMap.flipY = true;
  normalMap.generateMipmaps = true;
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2.5, 3.5);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(rData, size, size, THREE.RGBAFormat);
  roughnessMap.flipY = true;
  roughnessMap.generateMipmaps = true;
  roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  roughnessMap.magFilter = THREE.LinearFilter;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.5, 3.5);
  roughnessMap.needsUpdate = true;

  return { normalMap, roughnessMap };
}

function createClothBumpTexture(): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "#a0a0a0" : "#666666";
    ctx.fillRect(0, y, 256, 1.5);
  }
  for (let x = 0; x < 256; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? "rgba(185,185,185,0.45)" : "rgba(68,68,68,0.45)";
    ctx.fillRect(x, 0, 1.5, 256);
  }

  return canvasToDataTexture(canvas, {
    wrap: THREE.RepeatWrapping,
    repeat: [9, 13],
  });
}

// Authentic terracotta back cover matching Counting Descent (fixes the broken/blank back cover!)
function createBackCoverTexture(): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1152;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(768 / 1280, 1152 / 1920);
  const font = getPlayfairFamily();

  // Exact matching Counting Descent terracotta cover stock
  ctx.fillStyle = "#C35430";
  ctx.fillRect(0, 0, 1280, 1920);

  // Subtle matte paper-cloth vignette
  const grad = ctx.createRadialGradient(640, 860, 140, 640, 960, 1180);
  grad.addColorStop(0, "rgba(255, 224, 190, 0.08)");
  grad.addColorStop(1, "rgba(42, 14, 5, 0.28)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 1920);

  // Fine inner border rule
  ctx.strokeStyle = "rgba(250, 240, 224, 0.34)";
  ctx.lineWidth = 3;
  ctx.strokeRect(86, 86, 1108, 1748);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#FAF3E6";
  ctx.font = `400 34px ${font}`;
  ctx.fillText("P O E T R Y", 640, 170);

  ctx.fillStyle = "rgba(250, 243, 230, 0.45)";
  ctx.fillRect(540, 236, 200, 2);

  // Clean literary monograph description on the back cover
  ctx.fillStyle = "#FAF3E6";
  ctx.font = `400 40px ${font}`;
  const lines = [
    "In Counting Descent, Clint Smith",
    "traces the quiet weight of history",
    "across family names, war, labor,",
    "and the human body itself.",
  ];
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 640, 340 + idx * 66);
  });

  ctx.fillStyle = "rgba(250, 243, 230, 0.78)";
  ctx.font = `400 32px ${font}`;
  ctx.fillText("Write Bloody Publishing", 640, 1540);

  // Crisp subtle publisher ISBN barcode mark at lower right
  ctx.fillStyle = "#F4ECDC";
  ctx.fillRect(880, 1630, 240, 120);
  ctx.fillStyle = "#181310";
  for (let i = 0; i < 36; i++) {
    const bw = i % 3 === 0 ? 4 : i % 2 === 0 ? 2 : 3;
    ctx.fillRect(900 + i * 5.6, 1648, bw, 80);
  }

  return canvasToDataTexture(canvas, { srgb: true, anisotropy: 4 });
}

function createEndpaperTexture(): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 576;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(384 / 512, 576 / 768);

  ctx.fillStyle = "#181310";
  ctx.fillRect(0, 0, 512, 768);

  for (let i = 0; i < 36; i++) {
    const baseY = (i / 36) * 768;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= 512; x += 16) {
      const wave = Math.sin(x * 0.018 + i * 0.55) * 24 + Math.cos(x * 0.04 - i * 0.3) * 12;
      ctx.lineTo(x, baseY + wave);
    }
    ctx.strokeStyle =
      i % 3 === 0 ? "rgba(218, 174, 88, 0.28)" : "rgba(196, 86, 44, 0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  return canvasToDataTexture(canvas, { srgb: true, anisotropy: 4 });
}

function paintArchivalPaperBase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  side: "left" | "right"
) {
  const baseGrad = ctx.createRadialGradient(
    side === "right" ? W * 0.56 : W * 0.44,
    H * 0.46,
    W * 0.1,
    W * 0.5,
    H * 0.5,
    H * 0.72
  );
  baseGrad.addColorStop(0, "#F6EEDC");
  baseGrad.addColorStop(0.68, "#EFE3CC");
  baseGrad.addColorStop(1, "#DECAB0");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "rgba(92, 64, 34, 0.036)";
  for (let y = 0; y < H; y += 6) {
    ctx.fillRect(0, y, W, 1.2);
  }
  for (let i = 0; i < 550; i++) {
    const sx = hash2d(i, 19) * W;
    const sy = hash2d(i, 53) * H;
    const r = 0.9 + hash2d(i, 97) * 2.1;
    ctx.fillStyle = i % 3 === 0 ? "rgba(96, 62, 28, 0.075)" : "rgba(255, 250, 240, 0.14)";
    ctx.fillRect(sx, sy, r, r);
  }

  // Deep realistic curved-book spine gutter shadow
  if (side === "right") {
    const gutter = ctx.createLinearGradient(0, 0, W * 0.2, 0);
    gutter.addColorStop(0, "rgba(22, 11, 4, 0.62)");
    gutter.addColorStop(0.24, "rgba(38, 20, 8, 0.25)");
    gutter.addColorStop(0.58, "rgba(56, 34, 14, 0.06)");
    gutter.addColorStop(1, "rgba(56, 34, 14, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(0, 0, W * 0.2, H);
  } else {
    const gutter = ctx.createLinearGradient(W, 0, W * 0.8, 0);
    gutter.addColorStop(0, "rgba(22, 11, 4, 0.62)");
    gutter.addColorStop(0.24, "rgba(38, 20, 8, 0.25)");
    gutter.addColorStop(0.58, "rgba(56, 34, 14, 0.06)");
    gutter.addColorStop(1, "rgba(56, 34, 14, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(W * 0.8, 0, W * 0.2, H);
  }

  // Subtle outer deckle margin warmth
  const outer =
    side === "right"
      ? ctx.createLinearGradient(W * 0.91, 0, W, 0)
      : ctx.createLinearGradient(W * 0.09, 0, 0, 0);
  outer.addColorStop(0, "rgba(65, 42, 20, 0)");
  outer.addColorStop(1, "rgba(65, 42, 20, 0.18)");
  ctx.fillStyle = outer;
  ctx.fillRect(side === "right" ? W * 0.91 : 0, 0, W * 0.09, H);

  // Quiet classic monograph running head
  const font = getPlayfairFamily();
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "rgba(58, 38, 22, 0.44)";
  ctx.font = `400 25px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(
    side === "left" ? "C L I N T   S M I T H" : "C O U N T I N G   D E S C E N T",
    W * 0.5,
    78
  );
  ctx.fillStyle = "rgba(155, 96, 38, 0.28)";
  const ruleLeft = side === "left" ? 114 : 158;
  const ruleRight = side === "left" ? W - 158 : W - 114;
  ctx.fillRect(ruleLeft, 122, ruleRight - ruleLeft, 1.5);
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

// SPREAD 1 - LEFT PAGE: Exact V3 Overarching Comparative Thesis
function paintThesisLeftPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "left");

  ctx.save();
  ctx.globalCompositeOperation = "multiply";

  const x = 114;
  const maxW = W - 245;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#A93814";
  ctx.font = `600 28px ${font}`;
  ctx.fillText("Chapter II · Overarching Comparative Thesis", x, 190);

  ctx.fillStyle = "#A93814";
  ctx.fillRect(x, 240, 88, 3);

  ctx.fillStyle = "#1E1712";
  ctx.font = `400 48px ${font}`;
  const afterMain = drawWrappedText(
    ctx,
    'Across "a lineage" and "Passed Down", Clint Smith examines how Black identity is shaped by unchosen historical inheritances:',
    x,
    280,
    maxW,
    70
  );

  ctx.fillStyle = "#9C3714";
  ctx.font = `500 46px ${font}`;
  const afterSecond = drawWrappedText(
    ctx,
    "one externalized through lineage, war, and labor,",
    x,
    afterMain + 36,
    maxW,
    68
  );

  ctx.fillStyle = "#1E1712";
  ctx.font = `400 46px ${font}`;
  drawWrappedText(
    ctx,
    "and the other internalized within complexion and DNA.",
    x,
    afterSecond + 32,
    maxW,
    68
  );

  ctx.fillStyle = "rgba(48, 32, 18, 0.56)";
  ctx.font = `400 30px ${font}`;
  ctx.fillText("II", x, H - 108);
  ctx.restore();
}

// SPREAD 1 - RIGHT PAGE: Exact V3 Two Anchor Columns + Quiet Metadata Line
function paintThesisRightPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "right");

  ctx.save();
  ctx.globalCompositeOperation = "multiply";

  const x = 160;
  const maxW = W - 275;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#A93814";
  ctx.font = `500 62px ${font}`;
  ctx.fillText('"a lineage"', x, 265);

  ctx.fillStyle = "rgba(38, 28, 20, 0.65)";
  ctx.font = `400 32px ${font}`;
  ctx.fillText("(p. 24)", x + 340, 290);

  ctx.fillStyle = "#1E1712";
  ctx.font = `500 42px ${font}`;
  drawWrappedText(
    ctx,
    "External · Patronymic · Institutional · Active Confrontation",
    x,
    365,
    maxW - 30,
    60
  );

  ctx.fillStyle = "rgba(160, 108, 36, 0.45)";
  ctx.fillRect(x, 600, maxW - 60, 2);

  ctx.fillStyle = "#A93814";
  ctx.font = `500 62px ${font}`;
  ctx.fillText('"Passed Down"', x, 665);

  ctx.fillStyle = "rgba(38, 28, 20, 0.65)";
  ctx.font = `400 32px ${font}`;
  ctx.fillText("(p. 36)", x + 465, 690);

  ctx.fillStyle = "#1E1712";
  ctx.font = `500 42px ${font}`;
  drawWrappedText(
    ctx,
    "Internal · Maternal · Biological · Quiet Permanence",
    x,
    765,
    maxW - 30,
    60
  );

  ctx.fillStyle = "rgba(160, 108, 36, 0.35)";
  ctx.fillRect(x, 1005, maxW - 60, 1.5);

  ctx.fillStyle = "rgba(48, 32, 18, 0.84)";
  ctx.font = `400 34px ${font}`;
  drawWrappedText(
    ctx,
    "Student B Integrated Model · Three Conceptual Comparative Ideas · Eighteen IB Literary Techniques",
    x,
    1050,
    maxW - 40,
    52
  );

  ctx.fillStyle = "rgba(48, 32, 18, 0.56)";
  ctx.font = `400 30px ${font}`;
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

  const x = 58;
  const maxLineW = W - 92 - x; // Keeps every line cleanly inside the left edge and clear of the spine crease
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#120C07";
  ctx.font = `500 76px ${font}`;
  ctx.fillText("a lineage", x, 148);

  ctx.fillStyle = "#A93814";
  ctx.fillRect(x, 238, 102, 4);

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
        { t: "i look around", gap: true },
        { t: "and don't see anyone who looks like me", gap: true },
        { t: "most" },
      ],
    },
    {
      parts: [
        { t: "days", gap: true },
        { t: "i am still told i am picking up after white folks", gap: true },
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
        { t: "to pick it up off the carpet", gap: true },
        { t: "and place it back where it belongs" },
      ],
    },
  ];

  // Pick the largest crisp uniform font size (up to 41px) that keeps every full line & caesura unclipped
  const targetSize = 41;
  const targetGap = 26;
  let widest = 0;
  for (const line of lines) {
    let w = 0;
    for (const part of line.parts) {
      ctx.font = part.hl ? `600 ${targetSize}px ${font}` : `500 ${targetSize}px ${font}`;
      w += ctx.measureText(part.t).width;
      if (part.gap) w += targetGap;
    }
    if (w > widest) widest = w;
  }
  const fitRatio = widest > maxLineW ? maxLineW / widest : 1;
  const fontSize = Math.floor(targetSize * fitRatio * 2) / 2;
  const caesuraGap = Math.max(20, Math.round(targetGap * fitRatio));

  let y = 278;
  const rowGap = 132;
  for (const line of lines) {
    let curX = x;
    for (const part of line.parts) {
      ctx.font = part.hl ? `600 ${fontSize}px ${font}` : `500 ${fontSize}px ${font}`;
      ctx.fillStyle = part.hl ? "#9C2A08" : "#120C07";
      ctx.fillText(part.t, curX, y);
      curX += ctx.measureText(part.t).width;
      if (part.gap) curX += caesuraGap;
    }
    y += rowGap;
  }

  ctx.fillStyle = "rgba(48, 32, 18, 0.65)";
  ctx.font = `400 32px ${font}`;
  ctx.fillText("24", x, H - 102);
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

  const x = 116;
  const maxLineW = W - 56 - x;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#120C07";
  ctx.font = `500 76px ${font}`;
  ctx.fillText("Passed Down", x, 148);

  ctx.fillStyle = "#A93814";
  ctx.fillRect(x, 238, 102, 4);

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

  // Pick the largest crisp uniform font size (up to 46px) that fits every full line cleanly inside margins
  const targetSize = 46;
  let widest = 0;
  for (const couplet of couplets) {
    for (const line of couplet.lines) {
      let w = 0;
      for (const seg of line) {
        ctx.font = seg.hl ? `600 ${targetSize}px ${font}` : `500 ${targetSize}px ${font}`;
        w += ctx.measureText(seg.t).width;
      }
      if (w > widest) widest = w;
    }
  }
  const fitRatio = widest > maxLineW ? maxLineW / widest : 1;
  const fontSize = Math.floor(targetSize * fitRatio * 2) / 2;

  let y = 282;
  for (const couplet of couplets) {
    for (const line of couplet.lines) {
      let curX = x;
      for (const seg of line) {
        ctx.font = seg.hl ? `600 ${fontSize}px ${font}` : `500 ${fontSize}px ${font}`;
        ctx.fillStyle = seg.hl ? "#9C2A08" : "#120C07";
        ctx.fillText(seg.t, curX, y);
        curX += ctx.measureText(seg.t).width;
      }
      y += 68;
    }
    y += 78;
  }

  ctx.fillStyle = "rgba(48, 32, 18, 0.65)";
  ctx.font = `400 32px ${font}`;
  ctx.textAlign = "right";
  ctx.fillText("36", W - 104, H - 102);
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
  ctx.fillStyle = "#1E1712";
  ctx.font = `500 78px ${font}`;
  ctx.fillText("COUNTING", W * 0.54, H * 0.37);
  ctx.fillStyle = "#A8340E";
  ctx.font = `500 84px ${font}`;
  ctx.fillText("DESCENT", W * 0.54, H * 0.445);

  ctx.fillStyle = "#A93814";
  ctx.fillRect(W * 0.54 - 70, H * 0.505, 140, 3);

  ctx.fillStyle = "#2F241C";
  ctx.font = `400 42px ${font}`;
  ctx.fillText("Clint Smith", W * 0.54, H * 0.575);
  ctx.restore();
}

function createTerracottaSpineTexture(): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(256 / 320, 1024 / 1800);

  ctx.fillStyle = "#C35430";
  ctx.fillRect(0, 0, 320, 1800);

  ctx.fillStyle = "rgba(30, 10, 4, 0.1)";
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
  ctx.font = '500 50px "Playfair Display", Georgia, serif';
  ctx.fillText("COUNTING DESCENT   ·   CLINT SMITH", 0, 0);
  ctx.restore();

  return canvasToDataTexture(canvas, { srgb: true, anisotropy: 4 });
}

function createPageEdgeTexture(): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = "#E7D9C1";
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 3) {
    const isSig = x % 24 === 0;
    ctx.fillStyle = isSig
      ? "rgba(56, 32, 12, 0.34)"
      : x % 6 === 0
        ? "rgba(85, 56, 26, 0.16)"
        : "rgba(255, 250, 238, 0.28)";
    ctx.fillRect(x, 0, isSig ? 2.0 : 1.1, 512);
  }

  return canvasToDataTexture(canvas, { srgb: true, anisotropy: 4 });
}

// Sculpted arched page-block stack sitting strictly INSIDE the hardcover overhang
function createArchedStackGeometry(
  pageW: number,
  pageH: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(pageW, 0);
  shape.lineTo(pageW, thickness * 0.72);
  shape.bezierCurveTo(
    pageW * 0.65,
    thickness * 1.28,
    pageW * 0.22,
    thickness * 1.38,
    0,
    thickness * 0.24
  );
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: pageH,
    bevelEnabled: false,
    curveSegments: 40,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -pageH / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

// Smooth, natural book-page arch with exact analytical normals (zero triangle-soup alloc, zero clipping!)
function bendOpenBookPage(
  geo: THREE.PlaneGeometry,
  pageW: number,
  openAmount: number,
  flipProgress: number
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const sinFlip = Math.sin(flipProgress * Math.PI);
  const restingSign = 1 - 2 * flipProgress;
  const turnLift = sinFlip * 0.54 * openAmount;
  const archAmp = 0.142 * openAmount * restingSign;
  const invPageW = 1 / pageW;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const u = THREE.MathUtils.clamp(vx * invPageW, 0.0001, 0.9999);
    const uPow = Math.pow(u, 0.72);
    const u22 = Math.pow(u, 2.2);

    // Strictly positive arch toward the reader (+Z on right, -Z local -> +Z world on left)
    const arch = Math.sin(uPow * Math.PI) * archAmp;
    const dynamicCurl = Math.sin(u * Math.PI) * turnLift;
    const cornerDrag = u22 * (vy * 0.075) * sinFlip;

    pos.setZ(i, arch + dynamicCurl + cornerDrag);

    // Exact analytical partial derivatives dz/dx and dz/dy for ultra-silky lighting without computeVertexNormals()
    const dArchDu = Math.cos(uPow * Math.PI) * Math.PI * 0.72 * Math.pow(u, -0.28) * archAmp;
    const dCurlDu = Math.cos(u * Math.PI) * Math.PI * turnLift;
    const dCornerDu = 2.2 * Math.pow(u, 1.2) * (vy * 0.075) * sinFlip;
    const dzdx = (dArchDu + dCurlDu + dCornerDu) * invPageW;
    const dzdy = u22 * 0.075 * sinFlip;

    const invLen = 1 / Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1);
    norm.setXYZ(i, -dzdx * invLen, -dzdy * invLen, invLen);
  }
  pos.needsUpdate = true;
  norm.needsUpdate = true;
}

export default function BookSculpture() {
  const rootRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const spineGroupRef = useRef<THREE.Group>(null);
  const headBandRef = useRef<THREE.Mesh>(null);
  const tailBandRef = useRef<THREE.Mesh>(null);
  const ribbonRef = useRef<THREE.Mesh>(null);
  const rightStackRef = useRef<THREE.Mesh>(null);
  const leftStackRef = useRef<THREE.Mesh>(null);
  const sheet1Ref = useRef<THREE.Group>(null);
  const sheet2Ref = useRef<THREE.Group>(null);
  const sheet3Ref = useRef<THREE.Group>(null);

  const lastBendKeyRef = useRef<string>("");
  const lastBookFadeRef = useRef<number>(1);
  const jumpFadeRef = useRef<number>(1);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const hoverOffsetRef = useRef({ x: 0, y: 0, rx: 0, ry: 0, rz: 0, sc: 0 });
  const projVec = useMemo(() => new THREE.Vector3(), []);

  const coverTex = useLoader(THREE.TextureLoader, "/images/counting-descent-cover.jpg");

  useMemo(() => {
    coverTex.colorSpace = THREE.SRGBColorSpace;
    coverTex.anisotropy = 4;
    coverTex.needsUpdate = true;
  }, [coverTex]);

  const width = 2.48;
  const height = 3.72;
  const depth = 0.42;
  const boardT = 0.05;
  const pageW = width - 0.14;
  const pageH = height - 0.16;

  const { textures, geometries, materials } = useMemo(() => {
    const OUT_W = 896;
    const OUT_H = 1344;
    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = 1280;
    srcCanvas.height = 1920;
    const dstCanvas = document.createElement("canvas");
    dstCanvas.width = OUT_W;
    dstCanvas.height = OUT_H;
    const dstCtx = dstCanvas.getContext("2d")!;

    const paintToDataTex = (painter: (c: HTMLCanvasElement) => void) => {
      painter(srcCanvas);
      dstCtx.clearRect(0, 0, OUT_W, OUT_H);
      dstCtx.drawImage(srcCanvas, 0, 0, OUT_W, OUT_H);
      const img = dstCtx.getImageData(0, 0, OUT_W, OUT_H);
      const tex = new THREE.DataTexture(
        new Uint8Array(img.data.buffer),
        OUT_W,
        OUT_H,
        THREE.RGBAFormat
      );
      tex.flipY = true;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 4;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };

    const titleTex = paintToDataTex(paintTitlePage);
    const thesisLeftTex = paintToDataTex(paintThesisLeftPage);
    const thesisRightTex = paintToDataTex(paintThesisRightPage);
    const lineageTex = paintToDataTex(paintLineagePage);
    const passedDownTex = paintToDataTex(paintPassedDownPage);

    // Immediately release both temporary 2D canvas GPU backing stores
    srcCanvas.width = 0;
    srcCanvas.height = 0;
    dstCanvas.width = 0;
    dstCanvas.height = 0;
    const backCoverTex = createBackCoverTexture();
    const { normalMap: paperNormalTex, roughnessMap: paperRoughTex } =
      createPaperNormalAndRoughness();
    const clothBumpTex = createClothBumpTexture();
    const endpaperTex = createEndpaperTexture();
    const spineTex = createTerracottaSpineTexture();
    const pageEdgeTex = createPageEdgeTexture();

    // Ultra-smooth beveled cloth-wrapped hardcover board (zero rough corners)
    const boardShape = new THREE.Shape();
    const r = 0.042;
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
      bevelThickness: 0.015,
      bevelSize: 0.013,
      bevelSegments: 10,
      curveSegments: 16,
    });
    boardGeo.translate(0, 0, -boardT / 2);

    // Open-ended curved spine shell (high-segment smooth arc, NEVER clips forward into open pages!)
    const spineShellGeo = new THREE.CylinderGeometry(
      depth / 2,
      depth / 2,
      height,
      56,
      1,
      true,
      -Math.PI / 2,
      Math.PI
    );

    // Sculpted collector's edition raised spine binding hubs (curved half-torus bands)
    const spineHubGeo = new THREE.TorusGeometry(depth / 2 + 0.004, 0.014, 14, 36, Math.PI);

    // Rounded woven silk headband / tailband cylinder
    const endBandGeo = new THREE.CylinderGeometry(0.022, 0.022, depth - boardT * 2.1, 18);
    endBandGeo.rotateX(Math.PI / 2);

    // Flowing satin bookmark ribbon draped along the spine crease
    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.026, height / 2 - 0.07, 0.012),
      new THREE.Vector3(0.032, height * 0.14, 0.024),
      new THREE.Vector3(0.044, -height * 0.28, 0.028),
      new THREE.Vector3(0.085, -height / 2 - 0.14, 0.036),
    ]);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 28, 0.012, 8, false);
    ribbonGeo.scale(1.6, 1.0, 0.35);

    const rightStackGeo = createArchedStackGeometry(pageW, pageH, 0.145);
    const leftStackGeo = createArchedStackGeometry(pageW, pageH, 0.135);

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
    const s2FrontGeo = makePageGeo(false);
    const s2BackGeo = makePageGeo(true);
    const s3FrontGeo = makePageGeo(false);

    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      bumpMap: clothBumpTex,
      bumpScale: 0.01,
      roughness: 0.46,
      metalness: 0.06,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const backCoverMat = new THREE.MeshStandardMaterial({
      map: backCoverTex,
      bumpMap: clothBumpTex,
      bumpScale: 0.01,
      roughness: 0.48,
      metalness: 0.06,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const terracottaClothMat = new THREE.MeshStandardMaterial({
      color: "#C35430",
      bumpMap: clothBumpTex,
      bumpScale: 0.014,
      roughness: 0.56,
      metalness: 0.06,
      transparent: true,
    });

    const endpaperMat = new THREE.MeshStandardMaterial({
      map: endpaperTex,
      roughness: 0.74,
      metalness: 0.1,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      bumpMap: clothBumpTex,
      bumpScale: 0.012,
      roughness: 0.48,
      metalness: 0.1,
      side: THREE.DoubleSide,
      transparent: true,
    });

    const goldBandMat = new THREE.MeshStandardMaterial({
      color: "#F0C86B",
      emissive: "#5E3F0A",
      emissiveIntensity: 0.18,
      roughness: 0.2,
      metalness: 0.94,
      transparent: true,
    });

    const ribbonMat = new THREE.MeshStandardMaterial({
      color: "#9A2616",
      emissive: "#380A04",
      emissiveIntensity: 0.16,
      roughness: 0.34,
      metalness: 0.28,
      transparent: true,
    });

    const pageEdgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      color: "#F3E4C6",
      roughness: 0.72,
      metalness: 0.16,
      transparent: true,
    });

    const makePaperMat = (tex: THREE.DataTexture, side: THREE.Side) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        normalMap: paperNormalTex,
        normalScale: new THREE.Vector2(0.24, 0.24),
        roughnessMap: paperRoughTex,
        roughness: 0.92,
        metalness: 0.01,
        side,
        transparent: true,
      });

    return {
      textures: {
        titleTex,
        thesisLeftTex,
        thesisRightTex,
        lineageTex,
        passedDownTex,
        backCoverTex,
        paperNormalTex,
        paperRoughTex,
        clothBumpTex,
        endpaperTex,
        spineTex,
        pageEdgeTex,
      },
      geometries: {
        boardGeo,
        spineShellGeo,
        spineHubGeo,
        endBandGeo,
        ribbonGeo,
        rightStackGeo,
        leftStackGeo,
        s1FrontGeo,
        s1BackGeo,
        s2FrontGeo,
        s2BackGeo,
        s3FrontGeo,
      },
      materials: {
        frontCoverMat,
        backCoverMat,
        terracottaClothMat,
        endpaperMat,
        spineMat,
        goldBandMat,
        ribbonMat,
        pageEdgeMat,
        titleMat: makePaperMat(titleTex, THREE.FrontSide),
        thesisLeftMat: makePaperMat(thesisLeftTex, THREE.BackSide),
        thesisRightMat: makePaperMat(thesisRightTex, THREE.FrontSide),
        lineageMat: makePaperMat(lineageTex, THREE.BackSide),
        passedDownMat: makePaperMat(passedDownTex, THREE.FrontSide),
      },
    };
  }, [coverTex, width, height, depth, boardT, pageW, pageH]);

  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => {
        if (!active) return;
        const OUT_W = 896;
        const OUT_H = 1344;
        const srcCanvas = document.createElement("canvas");
        srcCanvas.width = 1280;
        srcCanvas.height = 1920;
        const dstCanvas = document.createElement("canvas");
        dstCanvas.width = OUT_W;
        dstCanvas.height = OUT_H;
        const dstCtx = dstCanvas.getContext("2d")!;

        const repaint = (painter: (c: HTMLCanvasElement) => void, tex: THREE.DataTexture) => {
          painter(srcCanvas);
          dstCtx.clearRect(0, 0, OUT_W, OUT_H);
          dstCtx.drawImage(srcCanvas, 0, 0, OUT_W, OUT_H);
          const img = dstCtx.getImageData(0, 0, OUT_W, OUT_H);
          tex.image.data = new Uint8Array(img.data.buffer);
          tex.needsUpdate = true;
        };

        repaint(paintTitlePage, textures.titleTex);
        repaint(paintThesisLeftPage, textures.thesisLeftTex);
        repaint(paintThesisRightPage, textures.thesisRightTex);
        repaint(paintLineagePage, textures.lineageTex);
        repaint(paintPassedDownPage, textures.passedDownTex);

        srcCanvas.width = 0;
        srcCanvas.height = 0;
        dstCanvas.width = 0;
        dstCanvas.height = 0;
      });
    }
    return () => {
      active = false;
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, geometries, materials]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointerRef.current.active = true;
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
    };
  }, []);

  useFrame((state, delta) => {
    const group = rootRef.current;
    if (!group) return;

    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const s1 = smoothScroll.s1;
    const s2 = smoothScroll.s2;
    const s3 = smoothScroll.s3;
    const s4 = smoothScroll.s4;
    const s7 = smoothScroll.s7;

    // Suppress book immediately while jumping directly to any middle comparative chapter (IV to VI)
    const jt = scrollStore.jumpTargetChapter;
    const jumpTargetAlpha = jt !== null && jt >= 4 && jt <= 6 ? 0 : 1;
    jumpFadeRef.current = THREE.MathUtils.damp(jumpFadeRef.current, jumpTargetAlpha, 22.0, dt);

    // Single unbroken parametric timeline uBook in [0, 3] across Chapters I -> II -> III
    const uBook = s1 + s2 + s3;

    // Close and clear cleanly BEFORE Chapter IV's comparative spread enters the viewport
    const closePhase = THREE.MathUtils.smoothstep(uBook, 2.46, 2.74);
    const enter4 = THREE.MathUtils.smoothstep(s4, 0.0, 0.04);
    const exited = Math.max(closePhase, enter4);
    const return7 = THREE.MathUtils.smoothstep(s7, 0.06, 0.72);

    const isReturning = return7 > 0.01 && exited >= 0.98;
    const bookFade =
      (isReturning ? Math.pow(return7, 0.85) : Math.pow(1 - exited, 1.4)) * jumpFadeRef.current;

    const visible = bookFade > 0.015;
    group.visible = visible;
    if (!visible) return;

    const clampedFade = THREE.MathUtils.clamp(bookFade, 0, 1);
    const fullyOpaque = clampedFade >= 0.995;
    const targetFade = fullyOpaque ? 1 : clampedFade;
    if (
      Math.abs(lastBookFadeRef.current - targetFade) >= 0.004 ||
      (fullyOpaque && lastBookFadeRef.current !== 1)
    ) {
      lastBookFadeRef.current = targetFade;
      const mats = Object.values(materials);
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        m.opacity = targetFade;
        m.depthWrite = fullyOpaque || targetFade > 0.65;
      }
    }

    const openIn = THREE.MathUtils.smoothstep(uBook, 0.44, 0.88);
    const openAmount = openIn * (1 - closePhase) * (1 - return7);

    let px = 0.25;
    let py = 0.02 + Math.sin(t * 0.45) * 0.03;
    let pz = -0.15;
    let rx = 0.08 + Math.cos(t * 0.35) * 0.01;
    let ry = -0.38;
    let rz = 0.02;
    let sc = 0.94;

    const hover = hoverOffsetRef.current;

    if (isReturning) {
      px = THREE.MathUtils.lerp(2.4, 0.28, return7);
      py = THREE.MathUtils.lerp(-1.5, -0.04, return7) + Math.sin(t * 0.45) * 0.03;
      pz = THREE.MathUtils.lerp(-2.2, -0.2, return7);
      rx = 0.1;
      ry = -0.44 + Math.sin(t * 0.22) * 0.06;
      rz = -0.02;
      sc = THREE.MathUtils.lerp(0.62, 0.84, return7);

      // Subtle interactive mouse-hover tilt, rotation, and magnetic float on the closing book
      let targetX = 0;
      let targetY = 0;
      let targetRx = 0;
      let targetRy = 0;
      let targetRz = 0;
      let targetSc = 0;

      if (return7 > 0.25 && pointerRef.current.active) {
        const halfW = width * sc * 0.5;
        projVec.set(px + Math.cos(ry) * halfW, py, pz - Math.sin(ry) * halfW);
        projVec.project(state.camera);

        const dx = pointerRef.current.x - projVec.x;
        const dy = pointerRef.current.y - projVec.y;
        const hitW = 0.34;
        const hitH = 0.54;

        if (Math.abs(dx) < hitW && Math.abs(dy) < hitH) {
          const nx = THREE.MathUtils.clamp(dx / hitW, -1, 1);
          const ny = THREE.MathUtils.clamp(dy / hitH, -1, 1);
          const strength = THREE.MathUtils.smoothstep(return7, 0.25, 0.65);
          targetX = nx * 0.16 * strength;
          targetY = ny * 0.11 * strength;
          targetRy = nx * 0.34 * strength;
          targetRx = -ny * 0.2 * strength;
          targetRz = -nx * 0.045 * strength;
          targetSc = 0.028 * strength;
        }
      }

      hover.x = THREE.MathUtils.damp(hover.x, targetX, 6.0, dt);
      hover.y = THREE.MathUtils.damp(hover.y, targetY, 6.0, dt);
      hover.rx = THREE.MathUtils.damp(hover.rx, targetRx, 6.0, dt);
      hover.ry = THREE.MathUtils.damp(hover.ry, targetRy, 6.0, dt);
      hover.rz = THREE.MathUtils.damp(hover.rz, targetRz, 6.0, dt);
      hover.sc = THREE.MathUtils.damp(hover.sc, targetSc, 6.0, dt);

      px += hover.x;
      py += hover.y;
      rx += hover.rx;
      ry += hover.ry;
      rz += hover.rz;
      sc += hover.sc;
    } else {
      hover.x = THREE.MathUtils.damp(hover.x, 0, 8.0, dt);
      hover.y = THREE.MathUtils.damp(hover.y, 0, 8.0, dt);
      hover.rx = THREE.MathUtils.damp(hover.rx, 0, 8.0, dt);
      hover.ry = THREE.MathUtils.damp(hover.ry, 0, 8.0, dt);
      hover.rz = THREE.MathUtils.damp(hover.rz, 0, 8.0, dt);
      hover.sc = THREE.MathUtils.damp(hover.sc, 0, 8.0, dt);

      const spinPhase = THREE.MathUtils.smoothstep(uBook, 0.0, 0.68);
      const divePhase = THREE.MathUtils.smoothstep(uBook, 0.42, 0.94);
      const poemZoom = THREE.MathUtils.smoothstep(uBook, 2.02, 2.34) * (1 - closePhase);

      const basePx =
        THREE.MathUtils.lerp(0.25, 0.0, divePhase) -
        (state.viewport.aspect < 1.55 ? 0.07 * poemZoom : 0);
      const basePy = THREE.MathUtils.lerp(0.02 + Math.sin(t * 0.45) * 0.03, -0.02, divePhase);
      const basePz = THREE.MathUtils.lerp(-0.15, 0.58, divePhase) + poemZoom * 0.46;
      const baseRx =
        THREE.MathUtils.lerp(0.08, 0.09, divePhase) * (1 - poemZoom * 0.55) +
        Math.cos(t * 0.2) * 0.006 * divePhase;
      const baseRy =
        -0.38 + spinPhase * (Math.PI * 2 + 0.38) + Math.sin(t * 0.2) * 0.015 * divePhase;
      const baseRz = THREE.MathUtils.lerp(0.02, 0.0, divePhase);
      const rawBaseSc = THREE.MathUtils.lerp(0.94, 0.96, divePhase);
      // Keep the full two-page open spread comfortably inside any viewport aspect ratio with zero cutoff
      const dist = Math.max(2.5, state.camera.position.z - basePz);
      const visH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(38 * 0.5));
      const visW = visH * state.viewport.aspect;
      const maxOpenSc = Math.min((visW * 0.89) / (width * 2), (visH * 0.92) / height);
      const baseSc = THREE.MathUtils.lerp(rawBaseSc, Math.min(rawBaseSc, maxOpenSc), openAmount);

      // Continuous blend into exit glide
      px = THREE.MathUtils.lerp(basePx, 2.2, closePhase);
      py = THREE.MathUtils.lerp(basePy, 1.35, closePhase);
      pz = THREE.MathUtils.lerp(basePz, -3.6, closePhase);
      rx = THREE.MathUtils.lerp(baseRx, 0.38, closePhase);
      ry = baseRy + closePhase * Math.PI * 0.95;
      rz = THREE.MathUtils.lerp(baseRz, 0.14, closePhase);
      sc = THREE.MathUtils.lerp(baseSc, 0.34, closePhase);
    }

    group.position.set(px, py, pz);
    group.rotation.set(rx, ry, rz);
    group.scale.setScalar(sc);

    // ZERO-CLIPPING KINEMATICS:
    // 1. Spine shell + raised binding hubs flatten smoothly BEHIND the book (-Z) as it opens
    if (spineGroupRef.current) {
      spineGroupRef.current.scale.set(
        THREE.MathUtils.lerp(1.0, 0.18, openAmount),
        1,
        THREE.MathUtils.lerp(1.0, 0.35, openAmount)
      );
      spineGroupRef.current.position.z = THREE.MathUtils.lerp(0, -depth / 2 - 0.015, openAmount);
    }
    if (ribbonRef.current) {
      ribbonRef.current.visible = openAmount > 0.45;
      ribbonRef.current.scale.set(1, 1, openAmount);
      ribbonRef.current.position.z = 0.018 * openAmount;
    }
    if (headBandRef.current && tailBandRef.current) {
      const bandZ = THREE.MathUtils.lerp(0, -depth / 2 + 0.02, openAmount);
      const bandScaleZ = THREE.MathUtils.lerp(1, 0.25, openAmount);
      headBandRef.current.position.z = bandZ;
      headBandRef.current.scale.z = bandScaleZ;
      tailBandRef.current.position.z = bandZ;
      tailBandRef.current.scale.z = bandScaleZ;
    }

    // 2. Front cover hinges slowly from 0 to -182 deg and shifts cleanly to match the back cover plane
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = -openAmount * (Math.PI * 1.015);
      frontCoverPivotRef.current.position.z = THREE.MathUtils.lerp(
        depth / 2 - boardT / 2,
        -depth / 2 + boardT / 2,
        openAmount
      );
    }

    // 3. Sheet 1 flips slowly across the Ch I -> Ch II transition after front cover opens
    const flip1Raw = THREE.MathUtils.smoothstep(uBook, 0.68, 1.06) * (1 - closePhase);
    const flip1 = flip1Raw * flip1Raw * (3 - 2 * flip1Raw);

    // 4. Left arched page stack grows cleanly after Sheet 1 lands
    if (leftStackRef.current) {
      const leftThick = THREE.MathUtils.smoothstep(flip1, 0.72, 1.0) * openAmount;
      leftStackRef.current.visible = leftThick > 0.02;
      leftStackRef.current.scale.set(1, 1, Math.max(0.01, leftThick));
    }

    // Right page stack fills full book thickness when closed and arches cleanly when open
    if (rightStackRef.current) {
      rightStackRef.current.scale.set(1, 1, THREE.MathUtils.lerp(2.05, 0.92, openAmount));
    }

    // 5. Sheet 2 flips slowly from Spread 1 -> Spread 2 across the second half of Chapter II (zero snap)
    const flip2Raw = THREE.MathUtils.smoothstep(uBook, 1.42, 1.96) * (1 - closePhase);
    const flip2 = flip2Raw * flip2Raw * (3 - 2 * flip2Raw);

    // Only recompute page vertex bending & normals when scroll state actually changes
    const bendKey = `${Math.round(openAmount * 90)}_${Math.round(flip1 * 90)}_${Math.round(flip2 * 90)}`;
    const needsBend = bendKey !== lastBendKeyRef.current;
    if (needsBend) {
      lastBendKeyRef.current = bendKey;
    }

    if (sheet1Ref.current) {
      sheet1Ref.current.visible = openAmount > 0.04;
      sheet1Ref.current.rotation.y = -flip1 * (Math.PI * 0.985);
      sheet1Ref.current.position.z = THREE.MathUtils.lerp(0.02, 0.035, flip1) * openAmount;
      if (needsBend) {
        bendOpenBookPage(geometries.s1FrontGeo, pageW, openAmount, flip1);
        bendOpenBookPage(geometries.s1BackGeo, pageW, openAmount, flip1);
      }
    }

    if (sheet2Ref.current) {
      sheet2Ref.current.visible = openAmount > 0.04;
      sheet2Ref.current.rotation.y = -flip2 * (Math.PI * 0.975);
      sheet2Ref.current.position.z = THREE.MathUtils.lerp(0.01, 0.068, flip2) * openAmount;
      if (needsBend) {
        bendOpenBookPage(geometries.s2FrontGeo, pageW, openAmount, flip2);
        bendOpenBookPage(geometries.s2BackGeo, pageW, openAmount, flip2);
      }
    }

    if (sheet3Ref.current) {
      sheet3Ref.current.visible = openAmount > 0.04;
      sheet3Ref.current.position.z = 0.004 * openAmount;
      if (needsBend) {
        bendOpenBookPage(geometries.s3FrontGeo, pageW, openAmount, 0);
      }
    }
  });

  return (
    <group ref={rootRef} position={[0.25, 0.02, -0.15]} rotation={[0.08, -0.38, 0.02]}>
      {/* Front cover board + left resting page stack strictly parented inside so NOTHING ever lingers outside! */}
      <group ref={frontCoverPivotRef} position={[0, 0, depth / 2 - boardT / 2]}>
        <mesh geometry={geometries.boardGeo} material={materials.terracottaClothMat} />
        {/* Front Cover Art (+Z outer face) */}
        <mesh position={[width / 2, 0, boardT / 2 + 0.015]} material={materials.frontCoverMat}>
          <planeGeometry args={[width - 0.04, height - 0.04]} />
        </mesh>
        {/* Marbled Endpaper (-Z inner face) */}
        <mesh
          position={[width / 2, 0, -boardT / 2 - 0.015]}
          rotation={[0, Math.PI, 0]}
          material={materials.endpaperMat}
        >
          <planeGeometry args={[width - 0.06, height - 0.06]} />
        </mesh>
        {/* Left resting arched page stack strictly attached to the inside of the front cover */}
        <mesh
          ref={leftStackRef}
          position={[0.02, 0, -boardT / 2 - 0.016]}
          rotation={[0, Math.PI, 0]}
          geometry={geometries.leftStackGeo}
          material={materials.pageEdgeMat}
          visible={false}
        />
      </group>

      {/* Back cover board with FULL authentic terracotta Back Cover Art on -Z and marbled endpaper on +Z */}
      <group position={[0, 0, -depth / 2 + boardT / 2]}>
        <mesh geometry={geometries.boardGeo} material={materials.terracottaClothMat} />
        {/* Real Counting Descent Back Cover Art (-Z outer face!) */}
        <mesh
          position={[width / 2, 0, -boardT / 2 - 0.015]}
          rotation={[0, Math.PI, 0]}
          material={materials.backCoverMat}
        >
          <planeGeometry args={[width - 0.04, height - 0.04]} />
        </mesh>
        {/* Marbled Endpaper (+Z inner face) */}
        <mesh position={[width / 2, 0, boardT / 2 + 0.015]} material={materials.endpaperMat}>
          <planeGeometry args={[width - 0.06, height - 0.06]} />
        </mesh>
      </group>

      {/* Open-ended curved terracotta spine shell + raised collector's hubs (recesses behind -Z when open - ZERO clipping!) */}
      <group ref={spineGroupRef} position={[0, 0, 0]}>
        <mesh
          rotation={[0, -Math.PI / 2, 0]}
          geometry={geometries.spineShellGeo}
          material={materials.spineMat}
        />
        {[-1.38, -0.72, 0.72, 1.38].map((hubY) => (
          <mesh
            key={hubY}
            position={[0, hubY, 0]}
            rotation={[Math.PI / 2, 0, Math.PI / 2]}
            geometry={geometries.spineHubGeo}
            material={materials.goldBandMat}
          />
        ))}
      </group>
      <mesh
        ref={headBandRef}
        position={[0.024, height / 2 - 0.068, 0]}
        geometry={geometries.endBandGeo}
        material={materials.goldBandMat}
      />
      <mesh
        ref={tailBandRef}
        position={[0.024, -height / 2 + 0.068, 0]}
        geometry={geometries.endBandGeo}
        material={materials.goldBandMat}
      />
      <mesh
        ref={ribbonRef}
        geometry={geometries.ribbonGeo}
        material={materials.ribbonMat}
        visible={false}
      />

      {/* Right resting arched page stack strictly seated inside the back cover */}
      <mesh
        ref={rightStackRef}
        position={[0.02, 0, -depth / 2 + boardT + 0.016]}
        geometry={geometries.rightStackGeo}
        material={materials.pageEdgeMat}
      />

      {/* SHEET 1: Front = Title Page, Back = Overarching Thesis (Left Page of Spread 1) */}
      <group ref={sheet1Ref} position={[0.02, 0, 0]} visible={false}>
        <mesh geometry={geometries.s1FrontGeo} material={materials.titleMat} />
        <mesh
          geometry={geometries.s1BackGeo}
          material={materials.thesisLeftMat}
          position={[0, 0, -0.002]}
        />
      </group>

      {/* SHEET 2: Front = Two Sites of Inheritance (Right Spread 1), Back = "a lineage" (Left Spread 2) */}
      <group ref={sheet2Ref} position={[0.02, 0, 0]} visible={false}>
        <mesh geometry={geometries.s2FrontGeo} material={materials.thesisRightMat} />
        <mesh
          geometry={geometries.s2BackGeo}
          material={materials.lineageMat}
          position={[0, 0, -0.002]}
        />
      </group>

      {/* SHEET 3: Front = "Passed Down" (Right Page of Spread 2) */}
      <group ref={sheet3Ref} position={[0.02, 0, 0]} visible={false}>
        <mesh geometry={geometries.s3FrontGeo} material={materials.passedDownMat} />
      </group>
    </group>
  );
}
