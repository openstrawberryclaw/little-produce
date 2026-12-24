import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { catalog, findProduce, illustratedShapes } from "../lib/catalog";
import { countForVolume, volumeAtWeek } from "../lib/pregnancy";
import { layoutPile } from "../lib/pile";
import { pineappleTray } from "../components/Pineapple";
import { ProduceScene } from "../components/ProduceScene";
import { section } from "../components/CutPiece";
import { withVolume, validDimensions, validMarketRange } from "../lib/volume";
import { bundledPhoto } from "../lib/photos";
import { references } from "../data/references";
import { shapes } from "../data/produce-profiles";

// Broad plausibility bands for a single market unit, in mL. These are
// regression guards against unit or serving-size mistakes, not study ranges.
const bands: [number, number, string][] = [
  [0.15, 0.6, "pea"],
  [30, 65, "loquat"],
  [41, 55, "feijoa"],
  [50, 105, "tamarillo"],
  [0.6, 3, "blueberry cranberry"],
  [
    1,
    8,
    "grape raspberry blackberry olive gooseberry mulberry garlic-clove spinach",
  ],
  [
    2,
    15,
    "green-bean snow-pea cherry grape-tomato baby-carrot chili-pepper serrano",
  ],
  [
    5,
    23,
    "strawberry cherry-tomato radish date asparagus kumquat okra french-breakfast-radish scallion",
  ],
  [
    10,
    55,
    "lychee rambutan brussels-sprout jalapeno mushroom kale shallot habanero new-potato broccoli-floret cauliflower-floret",
  ],
  [20, 95, "carrot apricot fig garlic plum passion-fruit celery key-lime"],
  [
    35,
    140,
    "kiwi lime mangosteen ginger roma-tomato clementine mini-cucumber baby-bok-choy",
  ],
  [
    55,
    225,
    "potato lemon mandarin peach pear tomato onion red-onion beet turnip parsnip guava nectarine",
  ],
  [
    95,
    340,
    "apple banana orange avocado mango artichoke bell-pepper yellow-bell-pepper green-bell-pepper zucchini sweet-potato star-fruit persimmon corn leek green-apple taro fennel chayote",
  ],
  [
    160,
    650,
    "cucumber broccoli grapefruit pomegranate dragon-fruit yellow-squash plantain asian-pear kohlrabi bitter-melon bok-choy beefsteak-tomato",
  ],
  [300, 1050, "eggplant coconut soursop daikon jicama"],
  [
    500,
    2100,
    "pineapple papaya butternut-squash acorn-squash cabbage red-cabbage lettuce cauliflower pomelo romaine spaghetti-squash",
  ],
  [1000, 4200, "cantaloupe honeydew mini-watermelon"],
  [1800, 9500, "durian pumpkin"],
  [5000, 14000, "watermelon"],
  [6000, 24000, "jackfruit"],
];
describe("catalog release checks", () => {
  it("checks a market unit, aliases, artwork and plausible dimensions for every item", () => {
    const tested = new Set<string>();
    for (const [min, max, names] of bands)
      for (const id of names.split(" ")) {
        const p = findProduce(id)!;
        expect(p.id).toBe(id);
        tested.add(id);
        expect(p.volumeMl!, id).toBeGreaterThanOrEqual(min);
        expect(p.volumeMl!, id).toBeLessThanOrEqual(max);
        for (const alias of [p.name, p.plural, ...p.aliases])
          expect(findProduce(alias)?.id, alias).toBe(id);
        expect(validDimensions(p.dimensionsCm)).toBe(true);
        expect(p.grams).toBeNull();
        const atlas = bundledPhoto(id);
        if (atlas) expect(existsSync("public" + atlas.src), id).toBe(true);
        else {
          expect(illustratedShapes.has(id), id).toBe(true);
          const markup = renderToStaticMarkup(
            <ProduceScene produce={p} volumeMl={1.5 * p.volumeMl!} />,
          );
          expect(markup).toContain('data-illustration="local"');
          expect(markup).toContain("data-cut-face");
        }
        if (id === "pineapple") continue;
        if (atlas)
          for (const [x, y, w, h] of atlas.frames) {
            expect(x + w).toBeLessThanOrEqual(atlas.width);
            expect(y + h).toBeLessThanOrEqual(atlas.height);
          }
        let prev = 200;
        for (let part = 1; part <= 9; part++) {
          const cut = section(p, part / 10);
          expect(cut.y, id).toBeLessThan(prev);
          expect(cut.rx, id).toBeGreaterThan(0);
          expect(cut.y, id).toBeLessThan(cut.base);
          prev = cut.y;
        }
      }
    expect(tested).toEqual(new Set(catalog.map((p) => p.id)));
  });
  it("preserves the quantity and scale for every comparison week of every profile", () => {
    for (const p of catalog) {
      let previous = 0;
      for (let week = 8; week <= 42; week++) {
        const ml = volumeAtWeek(week)!;
        const q = countForVolume(ml, p.volumeMl!);
        const count = q.count || q.raw;
        const pile =
          p.id === "pineapple"
            ? pineappleTray(count, p.dimensionsCm![1], p.volumeMl!)
            : layoutPile(count, p.volumeMl!, Math.max(...p.dimensionsCm!));
        const label = p.id + " week " + week;
        const sum = pile.items.reduce((n, item) => n + item.fraction, 0);
        expect(sum, label).toBeCloseTo(count, 7);
        expect(pile.items.length, label).toBe(Math.ceil(count));
        expect(count, label).toBeGreaterThanOrEqual(previous);
        expect(Math.abs(sum - ml / p.volumeMl!), label).toBeLessThanOrEqual(
          (q.raw < 10 ? 0.05 : 0.5) + 1e-7,
        );
        expect(
          pile.items.every(
            (i) =>
              i.x > 0 &&
              i.x < 400 &&
              i.y > 0 &&
              i.y < 320 &&
              i.size > 0 &&
              Number.isFinite(i.angle),
          ),
          label,
        ).toBe(true);
        if (pile.fraction)
          expect(pile.items.at(-1)!.fraction, label).toBeCloseTo(pile.fraction);
        previous = count;
      }
    }
  }, 30000);
  it("does not confuse one berry with a measured cluster or a clove with a bulb", () => {
    for (const [smaller, larger] of [
      ["garlic-clove", "garlic"],
      ["cherry tomato", "tomato"],
      ["mini watermelon", "watermelon"],
      ["grape", "kiwi"],
      ["baby carrot", "carrot"],
      ["blueberry", "strawberry"],
      ["new potato", "potato"],
    ]) {
      expect(findProduce(smaller)!.volumeMl!).toBeLessThan(
        findProduce(larger)!.volumeMl! / 2,
      );
    }
  });
  it("prioritizes source values even over contradictory model or storage data", () => {
    for (const [key, ref] of references) {
      const p = withVolume(
        {
          ...findProduce(key)!,
          volumeMl: 100,
          grams: 5,
          sizeClues: { displacementMl: 1 },
        },
        [1, 1, 1],
      );
      expect(p.volumeMl).toBe(ref.ml);
      expect(p.sourceUrl).toMatch(/^https:/);
    }
  });
  it("renders actual cross sections and batches thousands of individual draws", () => {
    const slice = renderToStaticMarkup(
      <ProduceScene
        produce={findProduce("watermelon")!}
        volumeMl={volumeAtWeek(42)}
      />,
    );
    expect(slice).toContain('data-item-fraction="0.4"');
    expect(slice).toContain("data-cut-face");
    const peas = renderToStaticMarkup(
      <ProduceScene
        produce={findProduce("peas")!}
        volumeMl={volumeAtWeek(42)}
      />,
    );
    expect(peas).toContain('data-drawn-items="13139"');
    expect(peas.length).toBeLessThan(20000);
  });
});
describe("unfamiliar produce", () => {
  const sample = {
    ...findProduce("apple")!,
    id: "quince",
    name: "quince",
    plural: "quinces",
    dimensionsCm: undefined,
  };
  it("rejects unit mix-ups, ignores stale volumes and stays stable across reloads", () => {
    for (const [axes, displacementMl, ratio] of [
      [[60, 60, 60], 113, 0.61],
      [[6, 6, 6], 99000, 0.61],
      [[6, 6, 6], 113, 10],
      [[0, 0, 0], 113, 0.61],
    ] as const) {
      const result = withVolume(
        {
          ...sample,
          volumeMl: 9700,
          sizeClues: { displacementMl, anchor: "apple", ratio },
        },
        axes,
      );
      expect(result.volumeMl).toBeGreaterThan(110);
      expect(result.volumeMl).toBeLessThan(116);
      expect(
        Math.cbrt(result.dimensionsCm.reduce((a, b) => a * b, 1)),
      ).toBeCloseTo(6, 1);
      expect(withVolume(result).volumeMl).toBe(result.volumeMl);
    }
  });
  it("keeps size differences even when the model repeats a rounded displacement and ratio", () => {
    const sizeClues = { displacementMl: 40, anchor: "kiwi", ratio: 0.8 };
    const first = withVolume(
      {
        ...sample,
        sizeClues: {
          ...sizeClues,
          marketMm: [
            [35, 30, 30],
            [55, 45, 45],
          ],
        },
      },
      [4.4, 3.6, 3.6],
    );
    const second = withVolume(
      {
        ...sample,
        sizeClues: {
          ...sizeClues,
          marketMm: [
            [60, 40, 40],
            [80, 50, 50],
          ],
        },
      },
      [7, 4.5, 4.5],
    );
    expect(first.volumeMl).toBeLessThan(34);
    expect(second.volumeMl).toBeGreaterThan(70);
    expect(
      withVolume({ ...sample, sizeClues }, [4.4, 3.6, 3.6]).volumeMl,
    ).toBeLessThan(
      withVolume({ ...sample, sizeClues }, [7, 4.5, 4.5]).volumeMl,
    );
    for (const estimate of [first, second]) {
      let saved = estimate;
      for (let i = 0; i < 10; i++)
        saved = withVolume(JSON.parse(JSON.stringify(saved)));
      expect(saved).toEqual(estimate);
    }
  });
  it("discards inverted, impossible, and wrong-unit ranges", () => {
    for (const invalid of [
      [],
      "45",
      [
        [0, 1, 2],
        [4, 5, 6],
      ],
      [
        [60, 40, 45],
        [40, 50, 50],
      ],
      [
        [1, 1, 1],
        [999, 999, 999],
      ],
    ])
      expect(validMarketRange(invalid)).toBe(false);
    const sizeClues = { displacementMl: 113, anchor: "apple", ratio: 0.61 };
    const result = withVolume(
      {
        ...sample,
        sizeClues: {
          ...sizeClues,
          marketMm: [
            [5, 5, 5],
            [7, 7, 7],
          ],
        },
      },
      [6, 6, 6],
    );
    expect(result.volumeMl).toBeCloseTo(113, 0);
    const estimate = withVolume(
      {
        ...sample,
        sizeClues: {
          ...sizeClues,
          marketMm: [
            [50, 50, 50],
            [70, 70, 70],
          ],
        },
      },
      [60, 60, 60],
    );
    expect(estimate.volumeMl).toBeCloseTo(113, 0);
    expect(estimate.dimensionsCm[0]).toBeCloseTo(6, 1);
  });
  it("draws every local shape without an AI image, a network request, or an emoji", () => {
    for (const shape of Object.keys(shapes) as (keyof typeof shapes)[]) {
      const p = withVolume({ ...sample, shape }, [7, 6, 5]);
      const markup = renderToStaticMarkup(
        <ProduceScene produce={p} volumeMl={p.volumeMl * 1.3} />,
      );
      expect(markup).toContain('data-illustration="local"');
      expect(markup).toContain("data-cut-face");
      expect(markup).not.toMatch(/api\/art|NaN|Infinity|🍎/);
    }
  });
});
