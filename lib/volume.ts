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
export function validMarketRange(value: unknown): value is [Axes, Axes] {
  if (!Array.isArray(value) || value.length !== 2) return false;
  const [low, high] = value;
  return (
    [low, high].every(
      (v) =>
        Array.isArray(v) &&
        v.length === 3 &&
        v.every((n) => typeof n === "number" && n >= 1 && n <= 1000),
    ) && low.every((d: number, i: number) => d <= high[i] && high[i] <= 2.5 * d)
  );
}
function marketCenter(range: [Axes, Axes]): Axes {
  const [low, high] = range;
  // Midpoint of each typical mature dimension, converting mm to cm.
  return low.map((d, i) => (d + high[i]) / 20) as Axes;
}
function plausibleAxes(axes: Axes | undefined, shape: Shape): axes is Axes {
  if (!axes) return false;
  const ratio = Math.max(...axes) / Math.min(...axes);
  if (shape !== "blade" && ratio >= 55) return false;
  if (shape === "berry" && Math.max(...axes) > 8) return false;
  return !["round", "oval", "bulb"].includes(shape) || ratio < 6;
}
function consistent(a: number, b: number, factor: number) {
  return Math.max(a, b) <= factor * Math.min(a, b);
}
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
  const center = validMarketRange(clues?.marketMm)
    ? marketCenter(clues.marketMm)
    : undefined;
  const ranged = plausibleAxes(center, shape)
    ? geometry(center, shape)
    : undefined;
  const geometric = plausibleAxes(axes, shape)
    ? geometry(axes, shape)
    : undefined;
  const signals = [geometric, absolute, relative].filter(finiteMl);
  // A missing anchor or displacement must not make a single cm/mm mix-up decisive.
  if (signals.length === 2 && finiteMl(ranged)) signals.push(ranged);
  let ml = signals[0] ?? (finiteMl(ranged) ? ranged : geometry(example, shape));
  if (signals.length === 3) ml = signals.sort((a, b) => a - b)[1];
  else if (
    !finiteMl(geometric) &&
    signals.length === 2 &&
    consistent(signals[0], signals[1], 2)
  )
    ml = Math.sqrt(signals[0] * signals[1]);
  // Direct mL and anchor ratios can be correlated, rounded guesses. Use the
  // median as a unit-error guard, then prefer agreeing physical dimensions.
  const useRange = finiteMl(ranged) && consistent(ranged, ml, 3);
  const useAxes = finiteMl(geometric) && consistent(geometric, ml, 3);
  if (useRange && useAxes && consistent(ranged, geometric, 2))
    ml = Math.sqrt(ranged * geometric);
  else if (useRange && !useAxes) ml = Math.sqrt(ranged * ml);
  else if (useAxes && !useRange) ml = Math.sqrt(geometric * ml);
  const base =
    useRange && !useAxes && center
      ? center
      : plausibleAxes(axes, shape)
        ? axes
        : example;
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
  // Never feed a previously rescaled drawing back into the estimator.
  const raw =
    suggested !== undefined
      ? suggested
      : produce.sizeClues?.observedCm !== undefined
        ? produce.sizeClues.observedCm
        : produce.dimensionsCm;
  const input = validDimensions(raw) ? raw : undefined;
  const { ml, axes } = profile
    ? { ml: unitVolume(id)!, axes: profile[1] }
    : estimateUnknown(produce, shape, input);
  return {
    ...produce,
    sizeClues: profile
      ? undefined
      : { ...produce.sizeClues, observedCm: input ?? null },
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
