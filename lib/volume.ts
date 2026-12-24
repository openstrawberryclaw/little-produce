import {
  profiles,
  shapes,
  type Shape,
  type Axes,
} from "@/data/produce-profiles";
import { references } from "@/data/references";
import type { ArtKind, Produce } from "./types";

const defaults: Record<ArtKind, Shape> = {
  apple: "round",
  berry: "berry",
  pear: "pear",
  carrot: "tapered",
  round: "round",
  banana: "curved",
  leaf: "leafy",
  potato: "root",
};
// Typical examples also supply a fallback when the resolver omits dimensions.
const examples: Record<Shape, string> = {
  round: "apple",
  oval: "kiwi",
  berry: "grape",
  pear: "pear",
  curved: "banana",
  tapered: "carrot",
  cylinder: "zucchini",
  pepper: "bell-pepper",
  ribbed: "star-fruit",
  root: "potato",
  bulb: "onion",
  crown: "broccoli",
  leafy: "bok-choy",
  blade: "spinach",
  pod: "green-bean",
  mushroom: "mushroom",
};
export function validDimensions(value: unknown): value is Axes {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(
      (n) =>
        typeof n === "number" && Number.isFinite(n) && n >= 0.1 && n <= 100,
    )
  );
}
export function validShape(value: unknown): value is Shape {
  return typeof value === "string" && Object.hasOwn(shapes, value);
}
function geometry(axes: Axes, shape: Shape) {
  return axes[0] * axes[1] * axes[2] * shapes[shape];
}
function profileFor(id: string) {
  return Object.hasOwn(profiles, id) ? profiles[id] : undefined;
}
function unitVolume(id: string) {
  const p = profileFor(id);
  return references.get(id)?.ml ?? (p && geometry(p[1], p[0]));
}
function finiteMl(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n) && n >= 0.1 && n <= 100000;
}
// Treat the three estimates as fallible cues. Their median rejects a single
// order-of-magnitude error, e.g. mm entered as cm by a model. Two estimates
// are blended only when reasonably consistent. Never accept a client volume.
function estimateUnknown(
  produce: Produce,
  shape: Shape,
  axes: Axes | undefined,
) {
  const clues = produce.sizeClues;
  const anchor =
    typeof clues?.anchor === "string" ? unitVolume(clues.anchor) : undefined;
  const relative =
    anchor &&
    typeof clues?.ratio === "number" &&
    clues.ratio >= 0.1 &&
    clues.ratio <= 10
      ? anchor * clues.ratio
      : undefined;
  const absolute = clues?.displacementMl;
  const example = profiles[examples[shape]][1];
  const plausible =
    axes &&
    (shape === "blade" || Math.max(...axes) / Math.min(...axes) < 55) &&
    (shape !== "berry" || Math.max(...axes) <= 8) &&
    (!["round", "oval", "bulb"].includes(shape) ||
      Math.max(...axes) / Math.min(...axes) < 6);
  const geometric = plausible ? geometry(axes, shape) : undefined;
  const signals = [geometric, absolute, relative].filter(finiteMl);
  let ml = signals[0] ?? geometry(example, shape);
  if (signals.length === 3) ml = signals.sort((a, b) => a - b)[1];
  else if (
    !plausible &&
    signals.length === 2 &&
    Math.max(...signals) / Math.min(...signals) <= 2
  )
    ml = Math.sqrt(signals[0] * signals[1]);
  // Keep the ruler in sync when a bad length unit is overruled.
  const base = plausible ? axes : example;
  const ratio = ml / geometry(base, shape);
  const normalized = base.map((d) =>
    Math.min(100, Math.max(0.1, d * Math.cbrt(ratio))),
  ) as Axes;
  return { ml, axes: normalized };
}
export function withVolume(
  produce: Produce,
  suggested?: unknown,
): Produce & { volumeMl: number; dimensionsCm: Axes; shape: Shape } {
  const id = profileFor(produce.id)
    ? produce.id
    : produce.name.toLowerCase().trim().replaceAll(" ", "-");
  const profile = profileFor(id);
  const reference = references.get(id);
  const shape =
    profile?.[0] ??
    (validShape(produce.shape)
      ? produce.shape
      : Object.hasOwn(defaults, produce.kind)
        ? defaults[produce.kind]
        : "round");
  const input = validDimensions(suggested)
    ? suggested
    : validDimensions(produce.dimensionsCm)
      ? produce.dimensionsCm
      : undefined;
  const { ml, axes } = profile
    ? { ml: unitVolume(id)!, axes: profile[1] }
    : estimateUnknown(produce, shape, input);
  return {
    ...produce,
    shape,
    color: /^#[0-9a-f]{6}$/i.test(produce.color) ? produce.color : "#83a148",
    custom: undefined,
    grams: null,
    portion: "One typical whole item",
    sourceLabel:
      reference?.label ??
      (profile
        ? "Shape and typical dimensions"
        : "Cross-checked size estimate"),
    sourceUrl: reference?.url ?? null,
    dimensionsCm: axes,
    volumeMl: Number(Math.max(0.1, Math.min(100000, ml)).toFixed(2)),
  };
}
