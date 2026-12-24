import { describe, expect, it } from "vitest";
import {
  countForVolume,
  parseDate,
  pregnancyAt,
  volumeAtWeek,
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
  it("uses volume ratios rather than weight ratios", () => {
    expect(countForVolume(300, 200)).toMatchObject({ count: 1.5 });
    expect(countForVolume(22, 22)).toMatchObject({ count: 1 });
    expect(countForVolume(1, 200).label).toBe("Less than 0.1");
    expect(() => countForVolume(300, 0)).toThrow();
  });
  it("has increasing volume estimates through weeks 41 and 42", () => {
    for (let week = 8; week < 42; week++)
      expect(volumeAtWeek(week + 1)!).toBeGreaterThan(volumeAtWeek(week)!);
    expect(volumeAtWeek(10)).toBe(3.7);
    expect(volumeAtWeek(14)).toBe(36.7);
    expect(volumeAtWeek(42)).toBeCloseTo((3685 / 1.2083) ** (1 / 0.9815));
    expect(volumeAtWeek(7)).toBeNull();
  });
});

describe("catalog and queries", () => {
  it("resolves only exact aliases, not unintended varieties", () => {
    expect(findProduce("  Strawberries ")?.id).toBe("strawberry");
    expect(findProduce("baby carrot")?.id).toBe("baby-carrot");
    expect(findProduce("  Pineapples ")?.id).toBe("pineapple");
    expect(findProduce("custard apple")).toBeUndefined();
  });
  it("has automatic volume estimates and unique identifiers", () => {
    expect(new Set(catalog.map((p) => p.id)).size).toBe(catalog.length);
    for (const p of catalog) {
      expect(p.volumeMl).toBeGreaterThan(0);
      expect(p.dimensionsCm).toHaveLength(3);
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
