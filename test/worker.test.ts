import { describe, expect, it, vi } from "vitest";
import worker, { type Env } from "../worker/index";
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
  it("automatically upgrades a cached item with no weight to a ready volume", async () => {
    const old = {
      id: "pitaya",
      name: "pitaya",
      plural: "pitayas",
      kind: "berry",
      grams: null,
    };
    const db = {
      prepare: (sql: string) => {
        const statement = {
          bind: () => statement,
          run: async () => ({}),
          first: async () =>
            sql.includes("JOIN produce")
              ? { record: JSON.stringify(old), art_status: "ready" }
              : { count: 1 },
        };
        return statement;
      },
    };
    const result = await worker.fetch(
      new Request("https://produce.test/api/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: "pitaya" }),
      }),
      { DB: db } as unknown as Env,
      context,
    );
    const data = (await result.json()) as {
      status: string;
      produce: { volumeMl: number; portion: string };
    };
    expect(data.status).toBe("ready");
    expect(data.produce.volumeMl).toBeCloseTo(452.39);
    expect(data.produce.portion).not.toMatch(/weight|enter|custom/);
  });
  it("serves health without disclosing secrets", async () => {
    const result = await worker.fetch(
      new Request("https://produce.test/api/health"),
      { OFFLINE: "true" } as Env,
      context,
    );
    expect(await result.json()).toEqual({ ok: true, mode: "offline" });
  });
});
