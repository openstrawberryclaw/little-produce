import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPreferences } from "../lib/storage";
import { findProduce } from "../lib/catalog";
afterEach(() => vi.unstubAllGlobals());
describe("saved volume preferences", () => {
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

describe("photographic preference migration", () => {
  it.each([false, true])(
    "preserves dimensions and date when photos are current: %s",
    (current) => {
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
              imageUrl: current ? "/api/art/quince?v=3" : "/api/art/quince",
              artStatus: "ready",
              ...(current ? { artVersion: 3, artVariants: 4 } : {}),
            },
          }),
      });
      const saved = loadPreferences()!;
      expect(saved.dueDate).toBe("2027-04-13");
      expect(saved.produce.id).toBe("quince");
      expect(saved.produce.dimensionsCm).toEqual([8, 7, 6]);
      expect(saved.produce.imageUrl).toBe(
        current ? "/api/art/quince?v=3" : undefined,
      );
      expect(saved.produce.artStatus).toBe(current ? "ready" : "missing");
    },
  );
});
