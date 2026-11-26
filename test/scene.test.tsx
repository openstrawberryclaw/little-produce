import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProduceScene } from "../components/ProduceScene";
import { findProduce } from "../lib/catalog";

describe("one picture per item", () => {
  it("paints all 2,710 blueberries as 169 full rows of 16 plus six items", () => {
    const html = renderToStaticMarkup(
      <ProduceScene produce={findProduce("blueberry")!} grams={3685} />,
    );
    expect(html).toContain(
      "2,710 blueberries by weight. Each picture is one blueberry.",
    );
    expect(html).toContain(
      'data-testid="full-rows" x="0" y="0" width="1024" height="10816"',
    );
    expect(html).toContain(
      'data-testid="last-row" x="0" y="10816" width="384" height="64"',
    );
    expect(html).toContain("Scroll to see all 2,710 blueberries.");
    expect(html).not.toMatch(/×|multiplier|group-label/);
  });
  it("reuses generated artwork for both a whole item and a fractional item", () => {
    const produce = { ...findProduce("apple")!, imageUrl: "/api/art/apple" };
    const html = renderToStaticMarkup(
      <ProduceScene produce={produce} grams={300} />,
    );
    expect(html).toContain('href="/api/art/apple"');
    expect(html).toContain(
      "1.6 apples by weight. Each picture is one apple, with a partial picture for the remaining fraction.",
    );
    expect(html).toContain('clip-path="url(#fraction-');
    expect(html).not.toContain("<img");
  });
});
