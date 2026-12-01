import atlases from "@/data/photo-atlases.json";
import type { Produce } from "./types";

export const PHOTO_VERSION = 2;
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
};
export function bundledPhoto(id: string) {
  const entry = bundled[id];
  return entry
    ? {
        src: `/produce-photo/${entry[0]}.png`,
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
