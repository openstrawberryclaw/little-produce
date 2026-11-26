import { describe, expect, it } from "vitest";
import {
  countForWeight,
  parseDate,
  pregnancyAt,
  sceneForCount,
  validateDueDate,
  weightAtWeek,
} from "../lib/pregnancy";
import { catalog, findProduce, validQuery } from "../lib/catalog";
describe("weekly comparisons", () => {
  it("uses completed calendar weeks through the due date and late weeks", () => {
    const due = "2027-04-13";
    expect(pregnancyAt(due, new Date(2026, 10, 23)).week).toBe(19);
    expect(pregnancyAt(due, new Date(2026, 10, 24)).week).toBe(20);
    expect(pregnancyAt(due, new Date(2026, 10, 30)).week).toBe(20);
    expect(pregnancyAt(due, new Date(2026, 11, 1)).week).toBe(21);
    expect(pregnancyAt(due, new Date(2027, 3, 13)).week).toBe(40);
    expect(pregnancyAt(due, new Date(2027, 3, 19)).week).toBe(40);
    expect(pregnancyAt(due, new Date(2027, 3, 20)).week).toBe(41);
    expect(pregnancyAt(due, new Date(2027, 3, 27)).week).toBe(42);
    expect(pregnancyAt(due, new Date(2027, 4, 27)).week).toBe(42);
  });
  it("uses local dates without daylight saving time drift", () => {
    expect(pregnancyAt("2027-03-15", new Date(2027, 2, 14)).remainingDays).toBe(
      1,
    );
    expect(parseDate("2026-02-31")).toBeNull();
    expect(parseDate("2028-02-29")).not.toBeNull();
    expect(validateDueDate("1900-01-01")).not.toBeNull();
  });
  it("doesn't invent early-week weights", () => {
    for (let w = 1; w < 8; w++) expect(weightAtWeek(w)).toBeNull();
    expect(weightAtWeek(8)).toBe(1);
    expect(weightAtWeek(42)).toBe(3685);
  });
  it("handles fractions, exact singulars and tiny quantities", () => {
    expect(countForWeight(300, 182)).toMatchObject({
      count: 1.6,
      label: "1.6",
    });
    expect(countForWeight(18, 18)).toMatchObject({ count: 1, label: "1" });
    expect(countForWeight(1, 182)).toMatchObject({
      count: 0,
      label: "Less than 0.1",
    });
    expect(() => countForWeight(300, 0)).toThrow();
    expect(() => countForWeight(300, Infinity)).toThrow();
  });
  it("shows every individual item across all produce and weeks", () => {
    for (const p of catalog)
      for (let week = 8; week <= 42; week++) {
        const { count, raw } = countForWeight(weightAtWeek(week)!, p.grams!);
        const scene = sceneForCount(count || raw);
        expect(scene.rows.reduce((sum, row) => sum + row.whole, 0)).toBe(
          Math.floor(count || raw),
        );
        expect(scene.whole + scene.fraction).toBeCloseTo(count || raw, 7);
        for (const row of scene.rows) {
          expect(row.x).toBeGreaterThanOrEqual(0);
          expect(row.y).toBeGreaterThanOrEqual(0);
          expect(
            row.x + (row.whole + (row.fraction > 0 ? 1 : 0)) * scene.cell,
          ).toBeLessThanOrEqual(400);
          expect(row.y + scene.cell).toBeLessThanOrEqual(268);
        }
      }
  });
  it.each([37, 205, 2710, 368500])(
    "renders %i actual items without a multiplier",
    (count) => {
      const scene = sceneForCount(count);
      expect(scene.whole).toBe(count);
      expect(scene.rows.reduce((sum, row) => sum + row.whole, 0)).toBe(count);
      expect(scene).not.toHaveProperty("unit");
    },
  );
  it("keeps fractional and invalid counts explicit", () => {
    expect(sceneForCount(1.6).whole).toBe(1);
    expect(sceneForCount(1.6).fraction).toBeCloseTo(0.6);
    expect(() => sceneForCount(Infinity)).toThrow();
    expect(() => sceneForCount(-1)).toThrow();
  });
});
describe("catalog and queries", () => {
  it("resolves only exact aliases, not unintended varieties", () => {
    expect(findProduce("  Strawberries ")?.id).toBe("strawberry");
    expect(findProduce("baby carrot")).toBeUndefined();
    expect(findProduce("pineapple")).toBeUndefined();
  });
  it("has sourced positive weights and unique identifiers", () => {
    expect(new Set(catalog.map((p) => p.id)).size).toBe(catalog.length);
    for (const p of catalog) {
      expect(p.grams).toBeGreaterThan(0);
      expect(p.sourceUrl).toMatch(/^https:\/\/fdc.nal.usda.gov\//);
    }
  });
  it("bounds free text and allows international names", () => {
    expect(validQuery("pêche")).toBe(true);
    expect(validQuery("dragon fruit")).toBe(true);
    expect(validQuery("<script>alert(1)</script>")).toBe(false);
    expect(validQuery("a".repeat(71))).toBe(false);
    expect(validQuery(42)).toBe(false);
  });
});
