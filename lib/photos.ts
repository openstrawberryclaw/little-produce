import frames from "@/data/art-frames.json";
import atlases from "@/data/cartoon-atlases.json";
import type { Produce } from "./types";

export const PHOTO_VERSION = 4;
export const PHOTO_VIEWS = 4;
const shares = new Map(
  Object.entries({
    "baby-carrot": "carrot",
    "cherry-tomato": "tomato",
    "roma-tomato": "tomato",
    "grape-tomato": "tomato",
    "beefsteak-tomato": "tomato",
    clementine: "mandarin",
    "key-lime": "lime",
    "mini-cucumber": "cucumber",
    "new-potato": "potato",
    "broccoli-floret": "broccoli",
    "cauliflower-floret": "cauliflower",
    "baby-bok-choy": "bok-choy",
  }),
);
export function bundledPhoto(id: string) {
  if (id === "pineapple")
    return {
      src: "/produce-cartoon/pineapple.png",
      ...atlases.pineapple,
      frames: [] as number[][],
      cuts: [] as number[][],
    };
  const key = shares.get(id) ?? id;
  if (!Object.hasOwn(frames, key)) return null;
  const entry = frames[key as keyof typeof frames];
  return { ...entry, src: `/produce-cartoon/${entry.sheet}.png` };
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
