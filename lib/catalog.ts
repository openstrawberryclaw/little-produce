import { withVolume } from "./volume";
import records from "@/data/seed-produce.json";
import { profiles, type Shape } from "@/data/produce-profiles";
import type { Produce, ArtKind } from "./types";
const kinds: Partial<Record<Shape, ArtKind>> = {
  pear: "pear",
  berry: "berry",
  curved: "banana",
  tapered: "carrot",
  root: "potato",
  leafy: "leaf",
  blade: "leaf",
  crown: "leaf",
};
const seeds = new Map((records as Produce[]).map((p) => [p.id, p]));
// Locally drawn profiles can ship with a source before a new atlas is created.
export const illustratedShapes = new Map<string, Produce["texture"]>([
  ["feijoa", "bumpy"],
  ["loquat", "spotted"],
  ["tamarillo", "smooth"],
]);
export const catalog = Object.entries(profiles).map(
  ([id, [shape, , color, plural, aliases = []]]) => {
    const seed = seeds.get(id);
    const name = seed?.name ?? id.replaceAll("-", " ");
    return withVolume({
      id,
      name,
      plural: plural ?? seed?.plural ?? name + "s",
      aliases: [...new Set([...(seed?.aliases ?? []), ...aliases])],
      grams: null,
      portion: "",
      sourceLabel: "",
      sourceUrl: null,
      emoji: seed?.emoji ?? "🌱",
      kind: seed?.kind ?? kinds[shape] ?? "round",
      color: "#" + color,
      texture: illustratedShapes.get(id),
      shape,
    });
  },
);
export function normalizeQuery(value: string) {
  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("en-US")
    .replace(/\s+/g, " ");
}
const key = (s: string) =>
  normalizeQuery(s)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[- ]+/g, " ");
const index = new Map<string, Produce>();
for (const p of catalog)
  for (const alias of [p.id, p.name, p.plural, ...p.aliases])
    index.set(key(alias), p);
export function findProduce(value: string) {
  const q = key(value);
  return (
    index.get(q) ??
    index.get(q.replace(/^(?:a |an |one |medium |whole |fresh |ripe )+/, ""))
  );
}
export function validQuery(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= 2 &&
    value.length <= 70 &&
    /^[\p{L}\p{M}\s'-]+$/u.test(value)
  );
}
