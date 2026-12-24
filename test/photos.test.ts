import { describe, expect, it } from "vitest";
import { clearEdgeBackground } from "../lib/photo-cutout";
import { bundledPhoto } from "../lib/photos";
import { catalog, illustratedShapes } from "../lib/catalog";
describe("illustrated assets", () => {
  it("removes chroma backdrops while keeping pale produce opaque", () => {
    const pixels = new Uint8ClampedArray(5 * 5 * 4);
    for (let i = 0; i < 25; i++) pixels.set([0, 0, 250, 255], i * 4);
    for (let y = 1; y < 4; y++)
      for (let x = 1; x < 4; x++)
        pixels.set([245, 245, 235, 255], (y * 5 + x) * 4);
    pixels.set([0, 0, 85, 255], 2 * 4);
    clearEdgeBackground(pixels, 5, 5);
    expect(pixels[2 * 4 + 3]).toBe(0);
    expect(pixels[3]).toBe(0);
    expect(pixels[(2 * 5 + 2) * 4 + 3]).toBe(255);
  });

  it("provides an atlas or a registered local drawing for every bundled choice", () => {
    for (const item of catalog) {
      if (illustratedShapes.has(item.id)) {
        expect(item.texture).toBeDefined();
        expect(item.shape).toBeDefined();
      } else expect(bundledPhoto(item.id)?.width, item.id).toBeGreaterThan(0);
    }
  });
  it("removes the outside background while preserving enclosed white fruit details", () => {
    const pixels = new Uint8ClampedArray(5 * 5 * 4).fill(255);
    for (let y = 1; y <= 3; y++)
      for (let x = 1; x <= 3; x++) {
        if (x === 2 && y === 2) continue;
        const offset = (y * 5 + x) * 4;
        pixels.set([140, 30, 25, 255], offset);
      }
    clearEdgeBackground(pixels, 5, 5);
    expect(pixels[3]).toBe(0);
    expect(pixels[(4 * 5 + 4) * 4 + 3]).toBe(0);
    expect(
      Array.from(pixels.slice((2 * 5 + 2) * 4, (2 * 5 + 2) * 4 + 4)),
    ).toEqual([255, 255, 255, 255]);
    expect(pixels[(1 * 5 + 1) * 4 + 3]).toBe(255);
  });
});
