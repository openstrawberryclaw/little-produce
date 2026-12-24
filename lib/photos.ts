import atlases from "@/data/cartoon-atlases.json";
import type { Produce } from "./types";

export const PHOTO_VERSION = 4;
export const PHOTO_VIEWS = 4;
const bundled: Record<string, [keyof typeof atlases, number]> = {
  strawberry: ["berries", 0],
  blueberry: ["berries", 1],
  grape: ["berries", 2],
  apple: ["round", 0],
  orange: ["round", 1],
  potato: ["round", 2],
  avocado: ["large", 0],
  mango: ["large", 1],
  artichoke: ["large", 2],
  banana: ["long", 0],
  carrot: ["long", 1],
  broccoli: ["long", 2],
  pineapple: ["pineapple", 0],
};
export function bundledPhoto(id: string) {
  const entry = bundled[id];
  return entry
    ? {
        src: `/produce-cartoon/${entry[0]}.png`,
        row: entry[1],
        ...atlases[entry[0]],
      }
    : null;
}
export const photoUrl = (id: string) => `/api/art/${id}?v=${PHOTO_VERSION}`;
export function hasPhotos(p: Produce) {
  return (
    !!bundledPhoto(p.id) ||
    (p.artVersion === PHOTO_VERSION &&
      p.artVariants === PHOTO_VIEWS &&
      p.imageUrl === photoUrl(p.id))
  );
}

// Choose a saturated backdrop far from the estimated skin color for clean cutouts.
export function photoBackdrop(color: string) {
  const hex = /^#[0-9a-f]{6}$/i.test(color) ? color : "#73946a";
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const blueDistance = rgb[0] ** 2 + rgb[1] ** 2 + (rgb[2] - 255) ** 2;
  const magentaDistance =
    (rgb[0] - 255) ** 2 + rgb[1] ** 2 + (rgb[2] - 255) ** 2;
  return blueDistance >= magentaDistance
    ? "electric blue RGB(0, 0, 255)"
    : "magenta RGB(255, 0, 255)";
}
