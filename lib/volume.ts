import type { ArtKind, Produce } from "./types";

// A measured whole fruit takes precedence over the geometric estimate, even
// when a cached result still contains a model's older dimensions.
const measured = new Map([
  [
    "pineapple",
    {
      volumeMl: 1420,
      dimensionsCm: [21.78, 13.29, 13.27] as [number, number, number],
      portion: "One whole MD2 pineapple",
      sourceLabel: "Shamsudin et al. (2023), Table 1, water displacement",
      sourceUrl: "https://dergipark.org.tr/en/download/article-file/3441857",
    },
  ],
]);

// Editorial estimates of the outer dimensions of one typical whole item, in cm.
// These are intentionally separate from edible-portion weights.
const dimensions: Record<string, [number, number, number]> = {
  strawberry: [4, 3.5, 3],
  blueberry: [1.4, 1.4, 1.4],
  apple: [7.5, 7.5, 7],
  banana: [20, 4, 3.5],
  orange: [7, 7, 7],
  carrot: [16, 3, 3],
  potato: [9, 7, 6],
  mango: [12, 8, 7],
  broccoli: [18, 12, 10],
  grape: [2.5, 2, 2],
  avocado: [11, 7, 7],
  artichoke: [12, 10, 10],
  watermelon: [32, 25, 25],
  cantaloupe: [15, 15, 15],
  "honeydew melon": [19, 17, 17],
  "dragon fruit": [12, 9, 8],
  pitaya: [12, 9, 8],
  raspberry: [2, 1.8, 1.8],
  blackberry: [2.5, 1.8, 1.8],
  cherry: [2.3, 2.3, 2.3],
  lemon: [8, 5.5, 5.5],
  lime: [5.5, 5, 5],
  pear: [10, 7, 7],
  peach: [7, 7, 7],
  plum: [5, 4.5, 4.5],
  apricot: [4.5, 4, 4],
  kiwi: [7, 5, 5],
  "kiwi fruit": [7, 5, 5],
  tomato: [6, 6, 5.5],
  "cherry tomato": [2.5, 2.5, 2.5],
  "baby carrot": [5, 1.2, 1.2],
  cucumber: [20, 4, 4],
  zucchini: [20, 5, 5],
  "bell pepper": [9, 8, 8],
  "jalapeño pepper": [7, 2.5, 2.5],
  onion: [7, 7, 6],
  radish: [3, 3, 3],
  pea: [0.8, 0.8, 0.8],
  "green pea": [0.8, 0.8, 0.8],
};
const defaults: Record<ArtKind, [number, number, number]> = {
  berry: [2.5, 2, 2],
  apple: [7, 7, 7],
  pear: [10, 7, 6],
  carrot: [15, 3, 3],
  round: [7, 7, 7],
  banana: [18, 4, 3.5],
  leaf: [15, 12, 10],
  potato: [9, 7, 6],
};
export function validDimensions(
  value: unknown,
): value is [number, number, number] {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(
      (n) =>
        typeof n === "number" && Number.isFinite(n) && n >= 0.1 && n <= 100,
    )
  );
}
export function withVolume(
  produce: Produce,
  suggested?: unknown,
): Produce & { volumeMl: number; dimensionsCm: [number, number, number] } {
  const key = produce.name.toLowerCase();
  const reference = measured.get(produce.id) ?? measured.get(key);
  if (reference)
    return { ...produce, custom: undefined, grams: null, ...reference };
  const axes =
    dimensions[produce.id.replaceAll("-", " ")] ??
    dimensions[key] ??
    (validDimensions(suggested)
      ? suggested
      : validDimensions(produce.dimensionsCm)
        ? produce.dimensionsCm
        : (defaults[produce.kind] ?? defaults.round));
  const volumeMl = Math.max(
    0.1,
    Math.min(100000, (Math.PI / 6) * axes[0] * axes[1] * axes[2]),
  );
  return {
    ...produce,
    custom: undefined,
    grams: null,
    portion: "One typical whole item",
    sourceLabel: "Estimated whole-item dimensions",
    sourceUrl: null,
    dimensionsCm: axes,
    volumeMl: Number(volumeMl.toFixed(2)),
  };
}
