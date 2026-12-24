import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPreferences } from "../lib/storage";
import { findProduce } from "../lib/catalog";
afterEach(() => vi.unstubAllGlobals());
describe("saved volume preferences", () => {
  it("replaces the previous generated pineapple without changing the date", () => {
    vi.stubGlobal("localStorage", {
      getItem: () =>
        JSON.stringify({
          dueDate: "2027-04-13",
          produce: {
            id: "pineapple",
            name: "pineapple",
            plural: "pineapples",
            kind: "berry",
            dimensionsCm: [22, 12, 12],
            volumeMl: 1658.76,
            imageUrl: "/api/art/pineapple?v=4",
            artVersion: 4,
            artVariants: 4,
          },
        }),
    });
    const saved = loadPreferences()!;
    expect(saved.dueDate).toBe("2027-04-13");
    expect(saved.produce.volumeMl).toBe(1420);
    expect(saved.produce.imageUrl).toBeUndefined();
    expect(saved.produce).toEqual(findProduce("pineapple"));
  });
  it("preserves the due date and choice while discarding an old custom weight", () => {
    vi.stubGlobal("localStorage", {
      getItem: () =>
        JSON.stringify({
          dueDate: "2027-04-13",
          produce: { ...findProduce("apple"), grams: 9999, custom: true },
        }),
    });
    const saved = loadPreferences();
    expect(saved?.dueDate).toBe("2027-04-13");
    expect(saved?.produce.id).toBe("apple");
    expect(saved?.produce.custom).toBeUndefined();
    expect(saved?.produce.volumeMl).toBeCloseTo(206.17, 2);
  });
  it("automatically restores a legacy fruit with missing weight", () => {
    vi.stubGlobal("localStorage", {
      getItem: () =>
        JSON.stringify({
          dueDate: "2027-04-13",
          produce: {
            id: "pitaya",
            name: "pitaya",
            plural: "pitayas",
            kind: "berry",
            grams: null,
            imageUrl: "https://untrusted.test/image",
          },
        }),
    });
    const saved = loadPreferences();
    expect(saved?.produce.volumeMl).toBeGreaterThan(0);
    expect(saved?.produce.imageUrl).toBeUndefined();
  });
});

describe("illustration style migration", () => {
  it.each([1, 3, 4])(
    "preserves dimensions and date when migrating art version %s",
    (version) => {
      const current = version === 4;
      vi.stubGlobal("localStorage", {
        getItem: () =>
          JSON.stringify({
            dueDate: "2027-04-13",
            produce: {
              ...findProduce("apple"),
              id: "quince",
              name: "quince",
              plural: "quinces",
              dimensionsCm: [8, 7, 6],
              imageUrl:
                version === 1
                  ? "/api/art/quince"
                  : `/api/art/quince?v=${version}`,
              artStatus: "ready",
              artVersion: version,
              artVariants: 4,
            },
          }),
      });
      const saved = loadPreferences()!;
      expect(saved.dueDate).toBe("2027-04-13");
      expect(saved.produce.id).toBe("quince");
      expect(saved.produce.dimensionsCm).toEqual([8, 7, 6]);
      expect(saved.produce.imageUrl).toBe(
        current ? "/api/art/quince?v=4" : undefined,
      );
      expect(saved.produce.artStatus).toBe(current ? "ready" : "missing");
    },
  );
});
