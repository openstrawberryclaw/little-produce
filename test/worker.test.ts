import { describe, expect, it, vi } from "vitest";
import worker, { selectPortion, type Env } from "../worker/index";
describe("USDA portions", () => {
  it("accepts fractional dimensions on a whole fruit", () => {
    expect(
      selectPortion([
        { amount: 1, gramWeight: 58, modifier: "fruit (2-1/8 inch dia)" },
      ])?.grams,
    ).toBe(58);
    expect(
      selectPortion([
        { amount: 1, gramWeight: 69, modifier: "1/8 of medium melon" },
      ]),
    ).toBeNull();
  });
  it("uses one countable item and rejects cups or sliced servings", () => {
    expect(
      selectPortion([
        { amount: 1, gramWeight: 240, modifier: "cup, chopped" },
        { amount: 50, gramWeight: 68, modifier: "berries" },
      ]),
    ).toEqual({ grams: 1.36, label: "1 berries; edible portion" });
    expect(
      selectPortion([{ amount: 1, gramWeight: 12, modifier: "slice" }]),
    ).toBeNull();
    expect(
      selectPortion([
        {
          amount: 1,
          gramWeight: 69,
          modifier: "medium (1/8 of medium melon)",
          portionDescription: "wedge",
        },
      ]),
    ).toBeNull();
    expect(
      selectPortion([
        { amount: 1, gramWeight: 100, modifier: "half of one medium fruit" },
      ]),
    ).toBeNull();
    expect(
      selectPortion([{ amount: 0, gramWeight: 50, modifier: "fruit" }]),
    ).toBeNull();
    expect(
      selectPortion([
        { amount: 1, gramWeight: 300, modifier: "large" },
        { amount: 1, gramWeight: 182, modifier: "medium" },
      ])?.grams,
    ).toBe(182);
  });
});
describe("API boundary", () => {
  const context = { waitUntil: vi.fn() } as unknown as ExecutionContext;
  it("rejects cross-origin paid operations before calling storage or AI", async () => {
    const result = await worker.fetch(
      new Request("https://produce.test/api/resolve", {
        method: "POST",
        headers: { Origin: "https://other.test" },
      }),
      {} as Env,
      context,
    );
    expect(result.status).toBe(403);
  });
  it("rejects unexpected routes without executing a model", async () => {
    const result = await worker.fetch(
      new Request("https://produce.test/api/nope"),
      {} as Env,
      context,
    );
    expect(result.status).toBe(404);
  });
  it("serves health without disclosing secrets", async () => {
    const result = await worker.fetch(
      new Request("https://produce.test/api/health"),
      { OFFLINE: "true", USDA_API_KEY: "private-test-key" } as Env,
      context,
    );
    expect(await result.json()).toEqual({ ok: true, mode: "offline" });
  });
});
