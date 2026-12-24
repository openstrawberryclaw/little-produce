import { describe, it, expect, vi } from "vitest";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker, { type Env } from "../worker/index";
import { withVolume } from "../lib/volume";
import type { Produce } from "../lib/types";

function harness(overrides: Record<string, unknown> = {}) {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync("migrations/0001_initial.sql", "utf8"));
  const db = {
    prepare: (sql: string) => ({
      bind: (...params: SQLInputValue[]) => ({
        first: async () => sqlite.prepare(sql).get(...params),
        run: async () => sqlite.prepare(sql).run(...params),
      }),
    }),
    batch: async (statements: { run: () => Promise<unknown> }[]) =>
      Promise.all(statements.map((s) => s.run())),
  };
  const run = vi.fn(
    async (_model: string, prompt: { messages: { content: string }[] }) => {
      const name = JSON.parse(prompt.messages[1].content).produce_name;
      return {
        response: {
          valid: true,
          name,
          plural: name + "s",
          kind: "pear",
          shape: "pear",
          texture: "spotted",
          color: "#edbf24",
          dimensionsCm: [62, 62, 61],
          anchor: "apple",
          ratio: 1.03,
          displacementMl: 190,
          ...overrides,
        },
      };
    },
  );
  const post = async (
    query: string,
    budget = 200,
    endpoint = "/api/resolve",
  ) => {
    const res = await worker.fetch(
      new Request("https://produce.test" + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      }),
      {
        DB: db,
        AI: { run },
        DAILY_RESOLUTIONS: String(budget),
      } as unknown as Env,
      { waitUntil: vi.fn() } as unknown as ExecutionContext,
    );
    expect(res.status).toBe(200);
    return (await res.json()) as { status: string; produce: Produce };
  };
  return { sqlite, run, post };
}
describe("text-only resolver", () => {
  it("checks market dimensions across the API, cache and browser with a missing anchor", async () => {
    const { sqlite, run, post } = harness({
      dimensionsCm: [60, 60, 60],
      marketMm: [
        [50, 50, 50],
        [70, 70, 70],
      ],
      shape: "round",
      ratio: null,
      displacementMl: 113,
    });
    try {
      const { produce } = await post("medlar");
      expect(produce.sizeClues?.marketMm).toEqual([
        [50, 50, 50],
        [70, 70, 70],
      ]);
      expect(produce.volumeMl).toBeCloseTo(113, 0);
      expect(produce.dimensionsCm?.[0]).toBeCloseTo(6, 1);
      const saved = (await post("medlars", 0)).produce;
      expect(withVolume(saved).volumeMl).toBe(produce.volumeMl);
      expect(run).toHaveBeenCalledTimes(1);
    } finally {
      sqlite.close();
    }
  });
  it("supports more than three new illustrated choices and never calls an image model", async () => {
    const { sqlite, run, post } = harness();
    try {
      for (const name of [
        "quince",
        "medlar",
        "sapote",
        "salak",
        "longan",
        "jambul",
      ]) {
        const result = await post(name);
        expect(result.status).toBe("ready");
        expect(result.produce.name).toBe(name);
        expect(result.produce.texture).toBe("spotted");
        expect(withVolume(result.produce).volumeMl).toBeCloseTo(192.61);
        expect((await post(name, 0, "/api/art/" + name)).status).toBe("local");
      }
      expect(run).toHaveBeenCalledTimes(6);
      expect(run.mock.calls.every(([model]) => model.includes("llama"))).toBe(
        true,
      );
      expect(
        sqlite.prepare("SELECT key FROM quotas WHERE key LIKE 'art:%'").all(),
      ).toHaveLength(0);
    } finally {
      sqlite.close();
    }
  });
  it("keeps bundled and cached produce available when new name calls are disabled", async () => {
    const { sqlite, run, post } = harness();
    try {
      const item = await post("Quince");
      expect((await post("quince", 0)).produce).toEqual(item.produce);
      expect((await post("quinces", 0)).produce).toEqual(item.produce);
      expect((await post("Piña", 0)).produce.volumeMl).toBe(1420);
      expect((await post("dragonfruit", 0)).produce.volumeMl).toBe(309.77);
      expect((await post("loquat", 0)).produce.volumeMl).toBe(43.01);
      expect((await post("pineapple guava", 0)).produce.volumeMl).toBe(48);
      expect((await post("tree tomatoes", 0)).produce.volumeMl).toBeCloseTo(
        74.22,
      );
      expect((await post("unfamiliar", 0)).status).toBe("error");
      expect(run).toHaveBeenCalledTimes(1);
    } finally {
      sqlite.close();
    }
  });
});
