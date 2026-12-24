import { describe, expect, it, vi } from "vitest";
import { DatabaseSync } from "node:sqlite";
import worker, { reserveQuota, type Env } from "../worker/index";
describe("API boundary", () => {
  const context = { waitUntil: vi.fn() } as unknown as ExecutionContext;
  it("serves the pineapple reference ahead of a previously generated record", async () => {
    const response = await worker.fetch(
      new Request("https://produce.test/api/produce/pineapple"),
      {} as Env,
      context,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      id: "pineapple",
      volumeMl: 1420,
      dimensionsCm: [21.78, 13.29, 13.27],
    });
  });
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
        body: JSON.stringify({ query: "previously cached pitaya" }),
      }),
      { DB: db } as unknown as Env,
      context,
    );
    const data = (await result.json()) as {
      status: string;
      produce: {
        volumeMl: number;
        portion: string;
        artStatus: string;
        imageUrl?: string;
      };
    };
    expect(data.status).toBe("ready");
    expect(data.produce.volumeMl).toBeCloseTo(309.77);
    expect(data.produce.portion).not.toMatch(/weight|enter|custom/);
    expect(data.produce.artStatus).toBeUndefined();
    expect(data.produce.imageUrl).toBeUndefined();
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

describe("illustration cache and quota", () => {
  const context = { waitUntil: vi.fn() } as unknown as ExecutionContext;
  it("does not charge the image quota for a bundled pineapple", async () => {
    const prepare = vi.fn((sql: string) => {
      const stmt = {
        bind: () => stmt,
        first: async () => ({ count: 1 }),
        run: async () => ({}),
      };
      if (sql.includes("UPDATE produce"))
        throw new Error("unexpected generation");
      return stmt;
    });
    const run = vi.fn();
    const result = await worker.fetch(
      new Request("https://produce.test/api/art/pineapple", { method: "POST" }),
      { DB: { prepare }, AI: { run } } as unknown as Env,
      context,
    );
    expect(await result.json()).toMatchObject({
      status: "bundled",
      atlas: { src: "/produce-cartoon/pineapple.png" },
    });
    expect(run).not.toHaveBeenCalled();
    expect(
      prepare.mock.calls.filter(([sql]) => sql.includes("INSERT INTO quotas")),
    ).toHaveLength(1);
  });
  it("serves all four new views without confusing the legacy cache", async () => {
    const get = vi.fn().mockResolvedValue(new ArrayBuffer(3));
    for (let view = 0; view < 4; view++) {
      const response = await worker.fetch(
        new Request(`https://produce.test/api/art/quince?v=4&view=${view}`),
        { ART: { get } } as unknown as Env,
        context,
      );
      expect(response.status).toBe(200);
      expect(get).toHaveBeenLastCalledWith(`v4:quince:${view}`, "arrayBuffer");
    }
    await worker.fetch(
      new Request("https://produce.test/api/art/quince"),
      { ART: { get } } as unknown as Env,
      context,
    );
    expect(get).toHaveBeenLastCalledWith("v1:quince", "arrayBuffer");
    get.mockClear();
    for (const view of ["4", "-1", "0.5", "NaN"]) {
      const response = await worker.fetch(
        new Request(`https://produce.test/api/art/quince?v=4&view=${view}`),
        { ART: { get } } as unknown as Env,
        context,
      );
      expect(response.status).toBe(400);
    }
    expect(get).not.toHaveBeenCalled();
  });
  it("enforces only the uncached name budget for resolutions", async () => {
    const sqlite = new DatabaseSync(":memory:");
    sqlite.exec(
      "CREATE TABLE quotas (key TEXT PRIMARY KEY, count INTEGER, expires INTEGER)",
    );
    const db = {
      prepare: (sql: string) => ({
        bind: (...args: (string | number)[]) => ({
          first: async () => sqlite.prepare(sql).get(...args),
        }),
      }),
    } as unknown as D1Database;
    try {
      for (let i = 0; i < 12; i++)
        expect(await reserveQuota(db, "resolve:today", 12, 100)).toBe(true);
      expect(await reserveQuota(db, "resolve:today", 12, 100)).toBe(false);
      expect(sqlite.prepare("SELECT count FROM quotas").get()?.count).toBe(12);
      expect(await reserveQuota(db, "resolve:small", 3, 100, 4)).toBe(false);
      expect(await reserveQuota(db, "resolve:off", 0, 100, 4)).toBe(false);
    } finally {
      sqlite.close();
    }
  });
});
