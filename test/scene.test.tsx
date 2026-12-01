import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProduceScene } from "../components/ProduceScene";
import { catalog, findProduce } from "../lib/catalog";
import { layoutPile } from "../lib/pile";
import { countForVolume, volumeAtWeek } from "../lib/pregnancy";
import { withVolume } from "../lib/volume";

describe("natural produce piles", () => {
  it.each([1, 13, 17, 200, 2710])(
    "places exactly %i individual whole items",
    (count) => {
      const pile = layoutPile(count, 22);
      expect(pile.items).toHaveLength(count);
      expect(pile.items.reduce((sum, item) => sum + item.fraction, 0)).toBe(
        count,
      );
      expect(
        pile.items.every(
          (item) => Number.isFinite(item.x) && Number.isFinite(item.y),
        ),
      ).toBe(true);
    },
  );
  it("keeps the quantity across all bundled produce and late weeks", () => {
    for (const produce of catalog)
      for (const week of [8, 20, 40, 41, 42]) {
        const volume = withVolume(produce).volumeMl;
        const { count, raw } = countForVolume(volumeAtWeek(week)!, volume);
        const pile = layoutPile(count || raw, volume);
        expect(
          pile.items.reduce((sum, item) => sum + item.fraction, 0),
        ).toBeCloseTo(count || raw, 8);
      }
  });
  it("has irregular positions, varied orientations and stable renders", () => {
    const pile = layoutPile(17, 22);
    expect(new Set(pile.items.map((p) => p.y)).size).toBe(17);
    expect(new Set(pile.items.map((p) => p.angle)).size).toBe(17);
    expect(new Set(pile.items.map((p) => p.view))).toEqual(
      new Set([0, 1, 2, 3]),
    );
    expect(layoutPile(17, 22)).toEqual(pile);
    expect(() => layoutPile(Infinity, 22)).toThrow();
  });
  it("sizes long produce by its length without changing the volume count", () => {
    const pile = layoutPile(47, 75.4, 16);
    expect(pile.items).toHaveLength(47);
    expect((pile.items[0].size * 0.65) / pile.pixelsPerCm).toBeCloseTo(16);
  });
  it("includes only the remaining fraction once", () => {
    const pile = layoutPile(1.6, 200);
    expect(pile.items).toHaveLength(2);
    expect(
      pile.items.reduce((sum, item) => sum + item.fraction, 0),
    ).toBeCloseTo(1.6);
  });
  it("renders one fruit instance for each counted item without tiling", () => {
    const produce = withVolume(findProduce("strawberry")!);
    const html = renderToStaticMarkup(
      <ProduceScene produce={produce} volumeMl={produce.volumeMl * 17} />,
    );
    expect([...html.matchAll(/data-item-fraction="1"/g)]).toHaveLength(17);
    expect(html).toContain("17 strawberries piled in a bowl, by volume.");
    expect(html).not.toMatch(/<pattern|scroll|×/);
  });
  it("uses photographic views and shows a fractional piece", () => {
    const produce = withVolume({
      ...findProduce("apple")!,
      imageUrl: "/api/art/apple",
    });
    const html = renderToStaticMarkup(
      <ProduceScene produce={produce} volumeMl={produce.volumeMl * 1.6} />,
    );
    expect(html).toContain('href="/produce-photo/round.png"');
    expect(html).not.toContain('href="/api/art/apple"');
    expect(html).toContain('clip-path="url(#fraction-');
    expect(html).toContain("1.6 apples piled in a tray, by volume.");
  });
  it("leaves the container empty before comparisons begin", () => {
    const html = renderToStaticMarkup(
      <ProduceScene produce={findProduce("strawberry")!} volumeMl={null} />,
    );
    expect(html).not.toContain("data-item-fraction");
  });
});
describe("automatic volume estimates", () => {
  it("uses typical whole-item dimensions, ignoring saved custom weights", () => {
    const apple = findProduce("apple")!;
    expect(withVolume({ ...apple, grams: 1, custom: true }).volumeMl).toBe(
      withVolume(apple).volumeMl,
    );
    expect(withVolume(apple).volumeMl).toBeCloseTo(
      (Math.PI / 6) * 7.5 * 7.5 * 7,
      2,
    );
  });
  it("accepts model dimensions and supplies a bounded fallback automatically", () => {
    const unfamiliar = {
      ...findProduce("apple")!,
      id: "unfamiliar-fruit",
      name: "unfamiliar fruit",
      dimensionsCm: undefined,
    };
    expect(withVolume(unfamiliar, [10, 8, 6]).volumeMl).toBeCloseTo(251.33, 2);
    expect(withVolume(unfamiliar, [Infinity, 0, -5]).volumeMl).toBeGreaterThan(
      0,
    );
  });
});
