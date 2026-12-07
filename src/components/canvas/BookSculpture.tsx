"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

const PAGE_SEGMENTS_X = 44;
const PAGE_SEGMENTS_Y = 10;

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

// Compute a true tangent-space Normal Map for cotton-rag laid paper (organic fibers + horizontal chain lines)
function createPaperNormalAndRoughness(): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const laidLine = Math.sin(y * 0.85) * 0.22 + (y % 48 === 0 ? -0.18 : 0);
    for (let x = 0; x < size; x++) {
      const fine = (hash2d(x, y) - 0.5) * 0.55;
      const mid = (hash2d(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 0.45;
      const fiber = Math.sin((x * 0.25 + y * 0.08) + hash2d(Math.floor(x / 8), Math.floor(y / 8)) * 6.0) * 0.14;
      heightField[y * size + x] = fine + mid + fiber + laidLine;
    }
  }

  const nCanvas = document.createElement("canvas");
  nCanvas.width = size;
  nCanvas.height = size;
  const nCtx = nCanvas.getContext("2d")!;
  const nImg = nCtx.createImageData(size, size);

  const rCanvas = document.createElement("canvas");
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext("2d")!;
  const rImg = rCtx.createImageData(size, size);

  const strength = 2.4;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dX = (heightField[y * size + xp] - heightField[y * size + xm]) * strength;
      const dY = (heightField[yp * size + x] - heightField[ym * size + x]) * strength;

      const len = Math.sqrt(dX * dX + dY * dY + 1.0);
      const nx = (-dX / len) * 0.5 + 0.5;
      const ny = (-dY / len) * 0.5 + 0.5;
      const nz = (1.0 / len) * 0.5 + 0.5;

      const idx = (y * size + x) * 4;
      nImg.data[idx] = Math.round(nx * 255);
      nImg.data[idx + 1] = Math.round(ny * 255);
      nImg.data[idx + 2] = Math.round(nz * 255);
      nImg.data[idx + 3] = 255;

      const rough = THREE.MathUtils.clamp(216 + heightField[y * size + x] * 28, 175, 250);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2.5, 3.5);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.5, 3.5);
  roughnessMap.needsUpdate = true;

  return { normalMap, roughnessMap };
}

// Woven linen bookcloth bump map for the terracotta hardcover boards
function createClothBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "#a4a4a4" : "#626262";
    ctx.fillRect(0, y, 256, 1.5);
  }
  for (let x = 0; x < 256; x += 3) {
    ctx.fillStyle = x % 6 === 0 ? "rgba(190,190,190,0.48)" : "rgba(65,65,65,0.48)";
    ctx.fillRect(x, 0, 1.5, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 13);
  tex.needsUpdate = true;
  return tex;
}

// Luxury obsidian, burnished gold & terracotta marbled endpaper texture for the inside of the hardcover boards
function createMarbledEndpaperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#17120F";
  ctx.fillRect(0, 0, 512, 768);

  // Flowing Turkish ebru marbled veins in antique gold and warm terracotta
  for (let i = 0; i < 48; i++) {
    const baseY = (i / 48) * 768;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= 512; x += 16) {
      const wave =
        Math.sin(x * 0.018 + i * 0.55) * 28 +
        Math.cos(x * 0.042 - i * 0.32) * 14 +
        Math.sin(x * 0.008 + i) * 18;
      ctx.lineTo(x, baseY + wave);
    }
    ctx.strokeStyle =
      i % 4 === 0
        ? "rgba(218, 174, 88, 0.36)"
        : i % 4 === 2
          ? "rgba(196, 86, 44, 0.28)"
          : "rgba(244, 232, 210, 0.1)";
    ctx.lineWidth = i % 3 === 0 ? 3.2 : 1.6;
    ctx.stroke();
  }

  // Subtle gold hairline border stamped inside the endpaper
  ctx.strokeStyle = "rgba(226, 184, 94, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 460, 716);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawFleuron(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  // Horizontal fine hairlines flanking a delicate diamond fleuron
  ctx.beginPath();
  ctx.moveTo(cx - 110, cy);
  ctx.lineTo(cx - 18, cy);
  ctx.moveTo(cx + 18, cy);
  ctx.lineTo(cx + 110, cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy - 9);
  ctx.lineTo(cx + 10, cy);
  ctx.lineTo(cx, cy + 9);
  ctx.lineTo(cx - 10, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintArchivalPaperBase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  side: "left" | "right"
) {
  // Warm antique cotton-rag paper stock with organic aging toward deckle margins
  const baseGrad = ctx.createRadialGradient(
    side === "right" ? W * 0.56 : W * 0.44,
    H * 0.44,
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

  // Authentic laid-paper horizontal lines & subtle cotton flecks
  ctx.fillStyle = "rgba(92, 64, 34, 0.042)";
  for (let y = 0; y < H; y += 6) {
    ctx.fillRect(0, y, W, 1.3);
  }
  for (let i = 0; i < 650; i++) {
    const sx = hash2d(i, 19) * W;
    const sy = hash2d(i, 53) * H;
    const r = 0.9 + hash2d(i, 97) * 2.4;
    ctx.fillStyle = i % 3 === 0 ? "rgba(96, 62, 28, 0.085)" : "rgba(255, 250, 240, 0.15)";
    ctx.fillRect(sx, sy, r, r);
  }

  // Ultra-faint reverse-page letterpress "show-through" ghost lines (makes paper look truly translucent & real!)
  ctx.fillStyle = "rgba(75, 52, 30, 0.028)";
  for (let r = 0; r < 14; r++) {
    const gw = 380 + ((r * 83) % 340);
    ctx.fillRect(side === "left" ? 130 : 180, 320 + r * 86, gw, 8);
  }

  // Deep realistic curved-book spine valley ambient occlusion shadow
  if (side === "right") {
    const gutter = ctx.createLinearGradient(0, 0, W * 0.22, 0);
    gutter.addColorStop(0, "rgba(22, 11, 4, 0.68)");
    gutter.addColorStop(0.22, "rgba(38, 20, 8, 0.3)");
    gutter.addColorStop(0.55, "rgba(56, 34, 14, 0.08)");
    gutter.addColorStop(1, "rgba(56, 34, 14, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(0, 0, W * 0.22, H);
  } else {
    const gutter = ctx.createLinearGradient(W, 0, W * 0.78, 0);
    gutter.addColorStop(0, "rgba(22, 11, 4, 0.68)");
    gutter.addColorStop(0.22, "rgba(38, 20, 8, 0.3)");
    gutter.addColorStop(0.55, "rgba(56, 34, 14, 0.08)");
    gutter.addColorStop(1, "rgba(56, 34, 14, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(W * 0.78, 0, W * 0.22, H);
  }

  // Deckle outer edge aging shadow
  const outer =
    side === "right"
      ? ctx.createLinearGradient(W * 0.9, 0, W, 0)
      : ctx.createLinearGradient(W * 0.1, 0, 0, 0);
  outer.addColorStop(0, "rgba(65, 42, 20, 0)");
  outer.addColorStop(1, "rgba(65, 42, 20, 0.22)");
  ctx.fillStyle = outer;
  ctx.fillRect(side === "right" ? W * 0.9 : 0, 0, W * 0.1, H);

  // Subtle top & bottom paper-edge vignette
  const topV = ctx.createLinearGradient(0, 0, 0, 85);
  topV.addColorStop(0, "rgba(68, 44, 22, 0.15)");
  topV.addColorStop(1, "rgba(68, 44, 22, 0)");
  ctx.fillStyle = topV;
  ctx.fillRect(0, 0, W, 85);

  const botV = ctx.createLinearGradient(0, H - 85, 0, H);
  botV.addColorStop(0, "rgba(68, 44, 22, 0)");
  botV.addColorStop(1, "rgba(68, 44, 22, 0.16)");
  ctx.fillStyle = botV;
  ctx.fillRect(0, H - 85, W, 85);

  // Refined running literary folio header with fine engraved rule
  const font = getPlayfairFamily();
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "rgba(58, 38, 22, 0.45)";
  ctx.font = `italic 28px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(side === "left" ? "C L I N T   S M I T H" : "C O U N T I N G   D E S C E N T", W * 0.5, 76);

  ctx.fillStyle = "rgba(155, 96, 38, 0.32)";
  const ruleLeft = side === "left" ? 112 : 158;
  const ruleRight = side === "left" ? W - 158 : W - 112;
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

// SPREAD 1 — LEFT PAGE: Illuminated Drop Cap + Overarching Comparative Thesis
function paintThesisLeftPage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const font = getPlayfairFamily();

  paintArchivalPaperBase(ctx, W, H, "left");

  ctx.save();
  ctx.globalCompositeOperation = "multiply";

  const x = 112;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  // Illuminated terracotta letterpress drop cap "B"
  ctx.fillStyle = "#A93814";
  ctx.font = `700 184px ${font}`;
  ctx.fillText("B", x - 6, 200);

  ctx.fillStyle = "#1E1712";
  ctx.font = `600 62px ${font}`;
  ctx.fillText("oth poems confront", x + 132, 224);
  ctx.fillText("histories the speaker", x + 132, 308);
  ctx.fillText("never chose,", x, 396);

  ctx.fillStyle = "#9E3612";
  ctx.font = `italic 600 60px ${font}`;
  const afterSecond = drawWrappedText(
    ctx,
    "with one carried through external lineage (a name, a war, a gun)",
    x,
    510,
    W - 265,
    84
  );

  ctx.fillStyle = "#1E1712";
  ctx.font = `500 58px ${font}`;
  const afterThird = drawWrappedText(
    ctx,
    "and the other written into biology itself (skin, freckles, DNA).",
    x,
    afterSecond + 36,
    W - 265,
    82
  );

  drawFleuron(ctx, W * 0.46, afterThird + 95, "rgba(169, 56, 20, 0.65)");

  ctx.fillStyle = "rgba(48, 32, 18, 0.58)";
  ctx.font = `italic 32px ${font}`;
  ctx.fillText("II", x, H - 108);
  ctx.restore();
}

// SPREAD 1 — RIGHT PAGE: Two Sites of Inheritance with Engraved Printer's Ornament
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
  ctx.font = `italic 700 72px ${font}`;
  ctx.fillText("a lineage", x, 240);

  ctx.fillStyle = "rgba(38, 28, 20, 0.68)";
  ctx.font = `500 34px ${font}`;
  ctx.fillText("page 24", x + 325, 270);

  ctx.fillStyle = "#1E1712";
  ctx.font = `600 42px ${font}`;
  drawWrappedText(ctx, "External, political, active struggle.", x, 355, maxW, 56);

  ctx.fillStyle = "#3E2F24";
  ctx.font = `italic 38px ${font}`;
  drawWrappedText(
    ctx,
    "History carried through a shared name, wartime betrayal, and a grandfather's gun.",
    x,
    435,
    maxW,
    54
  );

  drawFleuron(ctx, x + maxW * 0.46, 685, "rgba(169, 108, 34, 0.72)");

  ctx.fillStyle = "#A93814";
  ctx.font = `italic 700 72px ${font}`;
  ctx.fillText("Passed Down", x, 755);

  ctx.fillStyle = "rgba(38, 28, 20, 0.68)";
  ctx.font = `500 34px ${font}`;
  ctx.fillText("page 36", x + 455, 785);

  ctx.fillStyle = "#1E1712";
  ctx.font = `600 42px ${font}`;
  drawWrappedText(ctx, "Internal, bodily, quiet permanence.", x, 870, maxW, 56);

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

  ctx.fillStyle = "rgba(48, 32, 18, 0.58)";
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

  const x = 94;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#1E1712";
  ctx.font = `italic 700 72px ${font}`;
  ctx.fillText("a lineage", x, 175);

  ctx.fillStyle = "#A93814";
  ctx.fillRect(x, 268, 96, 3.5);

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

  let y = 325;
  const rowGap = 90;
  for (const line of lines) {
    let curX = x;
    for (const part of line.parts) {
      ctx.font = part.hl ? `700 30px ${font}` : `500 30px ${font}`;
      ctx.fillStyle = part.hl ? "#A8340E" : "#221A14";
      ctx.fillText(part.t, curX, y);
      curX += ctx.measureText(part.t).width;
      if (part.gap) curX += 32;
    }
    y += rowGap;
  }

  ctx.fillStyle = "rgba(48, 32, 18, 0.58)";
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

  const x = 160;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.fillStyle = "#1E1712";
  ctx.font = `italic 700 72px ${font}`;
  ctx.fillText("Passed Down", x, 175);

  ctx.fillStyle = "#A93814";
  ctx.fillRect(x, 268, 96, 3.5);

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

  let y = 325;
  for (const couplet of couplets) {
    for (const line of couplet.lines) {
      let curX = x;
      for (const seg of line) {
        ctx.font = seg.hl ? `700 35px ${font}` : `500 35px ${font}`;
        ctx.fillStyle = seg.hl ? "#A8340E" : "#221A14";
        ctx.fillText(seg.t, curX, y);
        curX += ctx.measureText(seg.t).width;
      }
      y += 52;
    }
    y += 48;
  }

  ctx.fillStyle = "rgba(48, 32, 18, 0.58)";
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
  ctx.fillStyle = "#1E1712";
  ctx.font = `700 84px ${font}`;
  ctx.fillText("COUNTING", W * 0.54, H * 0.37);
  ctx.fillStyle = "#A8340E";
  ctx.font = `italic 700 92px ${font}`;
  ctx.fillText("DESCENT", W * 0.54, H * 0.445);

  drawFleuron(ctx, W * 0.54, H * 0.515, "#A93814");

  ctx.fillStyle = "#2F241C";
  ctx.font = `500 44px ${font}`;
  ctx.fillText("Clint Smith", W * 0.54, H * 0.585);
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

  ctx.fillStyle = "#E4D4BA";
  ctx.fillRect(0, 0, 512, 512);

  // Fine stepped signatures of 160+ pages
  for (let x = 0; x < 512; x += 3) {
    const isSig = x % 24 === 0;
    ctx.fillStyle = isSig
      ? "rgba(56, 32, 12, 0.38)"
      : x % 6 === 0
        ? "rgba(85, 56, 26, 0.18)"
        : "rgba(255, 250, 238, 0.28)";
    ctx.fillRect(x, 0, isSig ? 2.0 : 1.1, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createArchedStackGeometry(
  pageW: number,
  pageH: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(pageW, 0);
  shape.lineTo(pageW, thickness * 0.68);
  shape.bezierCurveTo(
    pageW * 0.65,
    thickness * 1.44,
    pageW * 0.2,
    thickness * 1.56,
    0,
    thickness * 0.28
  );
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: pageH,
    bevelEnabled: false,
    curveSegments: 28,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -pageH / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

function bendOpenBookPage(
  geo: THREE.PlaneGeometry,
  pageW: number,
  openAmount: number,
  flipProgress: number
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const sinFlip = Math.sin(flipProgress * Math.PI);
  const restingSign = 1 - 2 * flipProgress;
  const turnLift = sinFlip * 0.62 * openAmount;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const u = THREE.MathUtils.clamp(vx / pageW, 0, 1);

    const spineArch = Math.sin(Math.pow(u, 0.68) * Math.PI) * 0.185 * openAmount * restingSign;
    const dynamicCurl = Math.sin(u * Math.PI) * turnLift;
    const cornerDrag = Math.pow(u, 2.2) * (vy * 0.1) * sinFlip;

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
  const fanLeavesRef = useRef<THREE.Group>(null);
  const sheet1Ref = useRef<THREE.Group>(null);
  const flutterARef = useRef<THREE.Mesh>(null);
  const flutterBRef = useRef<THREE.Mesh>(null);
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
  const depth = 0.46;
  const boardT = 0.052;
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
    const { normalMap: paperNormalTex, roughnessMap: paperRoughTex } =
      createPaperNormalAndRoughness();
    const clothBumpTex = createClothBumpTexture();
    const marbledEndpaperTex = createMarbledEndpaperTexture();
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

    const rightStackGeo = createArchedStackGeometry(pageW, pageH, 0.17);
    const leftStackGeo = createArchedStackGeometry(pageW, pageH, 0.15);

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
    const flutterAGeo = makePageGeo(false);
    const flutterBGeo = makePageGeo(false);
    const s2FrontGeo = makePageGeo(false);
    const s2BackGeo = makePageGeo(true);
    const s3FrontGeo = makePageGeo(false);

    // Flowing burnt-orange silk bookmark ribbon emerging down the center spine valley
    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, height / 2 - 0.1, 0.09),
      new THREE.Vector3(0.02, 0.0, 0.13),
      new THREE.Vector3(0.05, -height / 2 + 0.05, 0.12),
      new THREE.Vector3(0.18, -height / 2 - 0.28, 0.18),
      new THREE.Vector3(0.09, -height / 2 - 0.62, 0.08),
    ]);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 36, 0.025, 8, false);
    ribbonGeo.scale(1.65, 1, 0.22);

    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      bumpMap: clothBumpTex,
      bumpScale: 0.01,
      roughness: 0.5,
      metalness: 0.06,
    });

    const terracottaClothMat = new THREE.MeshStandardMaterial({
      color: "#C35430",
      bumpMap: clothBumpTex,
      bumpScale: 0.014,
      roughness: 0.62,
      metalness: 0.05,
    });

    const endpaperMat = new THREE.MeshStandardMaterial({
      map: marbledEndpaperTex,
      roughness: 0.72,
      metalness: 0.12,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      bumpMap: clothBumpTex,
      bumpScale: 0.012,
      roughness: 0.52,
      metalness: 0.08,
    });

    const goldBandMat = new THREE.MeshStandardMaterial({
      color: "#EBC368",
      roughness: 0.22,
      metalness: 0.92,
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
        normalMap: paperNormalTex,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughnessMap: paperRoughTex,
        roughness: 0.94,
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
        paperNormalTex,
        paperRoughTex,
        clothBumpTex,
        marbledEndpaperTex,
        spineTex,
        pageEdgeTex,
      },
      geometries: {
        boardGeo,
        rightStackGeo,
        leftStackGeo,
        s1FrontGeo,
        s1BackGeo,
        flutterAGeo,
        flutterBGeo,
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
          roughness: 0.4,
          metalness: 0.14,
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

      px = THREE.MathUtils.lerp(0.15, 0.0, divePhase);
      py = THREE.MathUtils.lerp(0.02 + Math.sin(t * 0.85) * 0.05, -0.06, divePhase);
      pz = THREE.MathUtils.lerp(-0.1, 0.82, divePhase);

      rx = THREE.MathUtils.lerp(0.08, 0.16, divePhase);
      ry = -0.38 + spinPhase * (Math.PI * 2 + 0.38);
      rz = THREE.MathUtils.lerp(0.02, 0.0, divePhase);
      sc = THREE.MathUtils.lerp(0.94, 0.98, divePhase);

      if (divePhase > 0.95 && closePhase < 0.01) {
        ry = Math.sin(t * 0.25) * 0.028;
        rx = 0.16 + Math.cos(t * 0.22) * 0.012;
        const poemZoom = THREE.MathUtils.smoothstep(s3, 0.05, 0.28) * (1 - closePhase);
        pz = THREE.MathUtils.lerp(0.82, 0.98, poemZoom);
      }

      if (closePhase > 0.001) {
        px = THREE.MathUtils.lerp(0.0, -2.6, closePhase);
        py = THREE.MathUtils.lerp(-0.06, 1.5, closePhase);
        pz = THREE.MathUtils.lerp(0.98, -3.5, closePhase);
        rx = THREE.MathUtils.lerp(0.16, 0.42, closePhase);
        ry = closePhase * Math.PI * 1.45;
        rz = closePhase * -0.2;
        sc = THREE.MathUtils.lerp(0.98, 0.44, closePhase);
      }
    }

    group.position.set(px, py, pz);
    group.rotation.set(rx, ry, rz);
    group.scale.setScalar(sc);

    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = -openAmount * (Math.PI * 1.045);
      frontCoverPivotRef.current.position.z = THREE.MathUtils.lerp(
        depth / 2 - boardT / 2,
        -depth / 2 + boardT / 2,
        openAmount
      );
    }

    if (leftStackRef.current) {
      leftStackRef.current.visible = openAmount > 0.15;
      leftStackRef.current.scale.set(1, 1, Math.max(0.01, openAmount));
      leftStackRef.current.rotation.y = -Math.PI;
    }
    if (rightStackRef.current) {
      rightStackRef.current.scale.set(1, 1, THREE.MathUtils.lerp(1.65, 1.0, openAmount));
    }
    if (fanLeavesRef.current) {
      fanLeavesRef.current.visible = openAmount > 0.35;
    }

    // SHEET 1 (Title Page -> Thesis Left Page)
    const flip1Raw = THREE.MathUtils.smoothstep(s1, 0.64, 0.96) * (1 - closePhase);
    const flip1 = flip1Raw * flip1Raw * (3 - 2 * flip1Raw);
    if (sheet1Ref.current) {
      sheet1Ref.current.rotation.y = -flip1 * (Math.PI * 0.972);
      sheet1Ref.current.position.z =
        THREE.MathUtils.lerp(0.13, 0.045, flip1) * openAmount + (1 - openAmount) * 0.14;
      bendOpenBookPage(geometries.s1FrontGeo, pageW, openAmount, flip1);
      bendOpenBookPage(geometries.s1BackGeo, pageW, openAmount, flip1);
    }

    // STAGGERED MULTI-LEAF FLUTTER SHEETS A & B (lush physical multi-page flip between Spread 1 & Spread 2)
    const flARaw =
      THREE.MathUtils.clamp(
        THREE.MathUtils.smoothstep(s2, 0.54, 0.84) + (s3 > 0.01 ? 1 : 0),
        0,
        1
      ) *
      (1 - closePhase);
    const flA = flARaw * flARaw * (3 - 2 * flARaw);
    if (flutterARef.current) {
      flutterARef.current.visible = flA > 0.01 && flA < 0.99;
      flutterARef.current.rotation.y = -flA * (Math.PI * 0.965);
      flutterARef.current.position.z = 0.092 * openAmount;
      bendOpenBookPage(geometries.flutterAGeo, pageW, openAmount, flA);
    }

    const flBRaw =
      THREE.MathUtils.clamp(
        THREE.MathUtils.smoothstep(s2, 0.6, 0.91) + (s3 > 0.01 ? 1 : 0),
        0,
        1
      ) *
      (1 - closePhase);
    const flB = flBRaw * flBRaw * (3 - 2 * flBRaw);
    if (flutterBRef.current) {
      flutterBRef.current.visible = flB > 0.01 && flB < 0.99;
      flutterBRef.current.rotation.y = -flB * (Math.PI * 0.962);
      flutterBRef.current.position.z = 0.088 * openAmount;
      bendOpenBookPage(geometries.flutterBGeo, pageW, openAmount, flB);
    }

    // SHEET 2 (Thesis Right Page -> "a lineage" Left Page)
    const flip2Raw =
      THREE.MathUtils.clamp(
        THREE.MathUtils.smoothstep(s2, 0.65, 0.98) + (s3 > 0.01 ? 1 : 0),
        0,
        1
      ) *
      (1 - closePhase);
    const flip2 = flip2Raw * flip2Raw * (3 - 2 * flip2Raw);
    if (sheet2Ref.current) {
      sheet2Ref.current.rotation.y = -flip2 * (Math.PI * 0.96);
      sheet2Ref.current.position.z =
        THREE.MathUtils.lerp(0.082, 0.078, flip2) * openAmount + (1 - openAmount) * 0.12;
      bendOpenBookPage(geometries.s2FrontGeo, pageW, openAmount, flip2);
      bendOpenBookPage(geometries.s2BackGeo, pageW, openAmount, flip2);
    }

    // SHEET 3 ("Passed Down" Right Page resting atop the right arched page stack)
    if (sheet3Ref.current) {
      sheet3Ref.current.position.z = 0.058 * openAmount + (1 - openAmount) * 0.1;
      bendOpenBookPage(geometries.s3FrontGeo, pageW, openAmount, 0);
    }
  });

  // Stepped outer fore-edge fanned leaf strips so the open book clearly displays layered paper pages!
  const steppedLeafOffsets = [0.018, 0.036, 0.054, 0.072];

  return (
    <group ref={rootRef} position={[0.15, 0.02, -0.1]} rotation={[0.08, -0.38, 0.02]}>
      {/* Front cover board with French hinge groove & marbled luxury endpaper */}
      <group ref={frontCoverPivotRef} position={[0, 0, depth / 2 - boardT / 2]}>
        <mesh geometry={geometries.boardGeo} material={materials.terracottaClothMat} />
        {/* Embossed vertical French crease hinge groove along spine edge */}
        <mesh position={[0.13, 0, boardT / 2 + 0.012]} material={materials.goldBandMat}>
          <boxGeometry args={[0.012, height - 0.16, 0.008]} />
        </mesh>
        <mesh position={[width / 2, 0, boardT / 2 + 0.015]} material={materials.frontCoverMat}>
          <planeGeometry args={[width - 0.04, height - 0.04]} />
        </mesh>
        {/* Marbled obsidian-and-gold endpaper visible inside front cover */}
        <mesh
          position={[width / 2, 0, -boardT / 2 - 0.015]}
          rotation={[0, Math.PI, 0]}
          material={materials.endpaperMat}
        >
          <planeGeometry args={[width - 0.07, height - 0.07]} />
        </mesh>
      </group>

      {/* Back cover board with marbled luxury endpaper */}
      <group position={[0, 0, -depth / 2 + boardT / 2]}>
        <mesh geometry={geometries.boardGeo} material={materials.terracottaClothMat} />
        <mesh position={[width / 2, 0, boardT / 2 + 0.015]} material={materials.endpaperMat}>
          <planeGeometry args={[width - 0.07, height - 0.07]} />
        </mesh>
      </group>

      {/* Curved terracotta spine + dual-color woven silk head-band & tail-band */}
      <mesh
        position={[0, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        material={materials.spineMat}
      >
        <cylinderGeometry
          args={[depth / 2, depth / 2, height, 36, 1, false, -Math.PI / 2, Math.PI]}
        />
      </mesh>
      <mesh position={[0.03, height / 2 - 0.068, 0]} material={materials.goldBandMat}>
        <boxGeometry args={[0.09, 0.042, depth - boardT * 2.1]} />
      </mesh>
      <mesh position={[0.03, -height / 2 + 0.068, 0]} material={materials.goldBandMat}>
        <boxGeometry args={[0.09, 0.042, depth - boardT * 2.1]} />
      </mesh>

      {/* Sculpted 3D Arched Page-Block Stacks */}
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

      {/* Stepped physical fanned leaf edges along both left & right open fore-edges */}
      <group ref={fanLeavesRef} visible={false}>
        {steppedLeafOffsets.map((off, idx) => (
          <group key={idx}>
            <mesh
              position={[pageW + 0.01 - off * 0.35, 0, -0.05 + off]}
              material={materials.pageEdgeMat}
            >
              <boxGeometry args={[0.025, pageH - idx * 0.01, 0.008]} />
            </mesh>
            <mesh
              position={[-pageW - 0.01 + off * 0.35, 0, -0.05 + off]}
              material={materials.pageEdgeMat}
            >
              <boxGeometry args={[0.025, pageH - idx * 0.01, 0.008]} />
            </mesh>
          </group>
        ))}
      </group>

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

      {/* STAGGERED MULTI-PAGE FLUTTER INTERLEAVES */}
      <mesh
        ref={flutterARef}
        position={[0.02, 0, 0]}
        geometry={geometries.flutterAGeo}
        material={materials.interleafMat}
        visible={false}
      />
      <mesh
        ref={flutterBRef}
        position={[0.02, 0, 0]}
        geometry={geometries.flutterBGeo}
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
