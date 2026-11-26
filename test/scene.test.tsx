import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProduceScene } from "../components/ProduceScene";
import { receptacleFor } from "../components/Receptacle";
import { findProduce } from "../lib/catalog";

describe("produce containers", () => {
  it("fits all 2,710 blueberries in one bowl without scrolling or multipliers", () => {
    const html = renderToStaticMarkup(
      <ProduceScene produce={findProduce("blueberry")!} grams={3685} />,
    );
    expect(html).toContain(
      "2,710 blueberries in a bowl. Each picture is one blueberry.",
    );
    const painted = [...html.matchAll(/data-item-count="(\d+)"/g)].reduce(
      (sum, match) => sum + Number(match[1]),
      0,
    );
    expect(painted).toBe(2710);
    expect(html).toContain('viewBox="0 40 400 280"');
    expect(html).not.toMatch(/×|multiplier|scroll|scene-window/);
  });
  it("reuses generated artwork for whole and fractional fruit in a basket", () => {
    const produce = { ...findProduce("apple")!, imageUrl: "/api/art/apple" };
    const html = renderToStaticMarkup(
      <ProduceScene produce={produce} grams={300} />,
    );
    expect(html).toContain('href="/api/art/apple"');
    expect(html).toContain(
      "1.6 apples in a basket. Each picture is one apple, with a partial picture for the remaining fraction.",
    );
    expect(html).toContain('clip-path="url(#fraction-');
    expect(html).not.toContain("<img");
  });
  it.each([
    ["strawberry", "bowl"],
    ["avocado", "basket"],
    ["carrot", "tray"],
  ])("uses an appropriate container for %s", (name, kind) => {
    expect(receptacleFor(findProduce(name)!)).toBe(kind);
  });
  it("does not show a pretend quantity before weight comparisons begin", () => {
    const html = renderToStaticMarkup(
      <ProduceScene produce={findProduce("strawberry")!} grams={null} />,
    );
    expect(html).toContain("Weight comparisons begin at week 8");
    expect(html).not.toContain("data-item-count");
  });
});
