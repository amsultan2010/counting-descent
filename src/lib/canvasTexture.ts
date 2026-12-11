import * as THREE from "three";

export interface CanvasTextureOptions {
  srgb?: boolean;
  wrap?: THREE.Wrapping;
  repeat?: [number, number];
  anisotropy?: number;
}

/**
 * Extracts RGBA pixel data from a 2D canvas into a THREE.DataTexture and immediately
 * zeroes the canvas dimensions (0x0) so Chromium releases the GPU-accelerated 2D
 * Skia/IOSurface backing store instead of retaining duplicate memory alongside WebGL.
 */
export function canvasToDataTexture(
  canvas: HTMLCanvasElement,
  options?: CanvasTextureOptions
): THREE.DataTexture {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  const imgData = ctx ? ctx.getImageData(0, 0, w, h) : new ImageData(w, h);
  const data = new Uint8Array(imgData.data.buffer);

  // Immediately release the 2D canvas GPU backing store
  canvas.width = 0;
  canvas.height = 0;

  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.flipY = true;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (options?.srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (options?.wrap !== undefined) {
    tex.wrapS = options.wrap;
    tex.wrapT = options.wrap;
  }
  if (options?.repeat) {
    tex.repeat.set(options.repeat[0], options.repeat[1]);
  }
  if (options?.anisotropy) {
    tex.anisotropy = Math.min(options.anisotropy, 4);
  }
  tex.needsUpdate = true;
  return tex;
}
