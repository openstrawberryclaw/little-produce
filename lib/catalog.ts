import { withVolume } from "./volume";
import records from "@/data/seed-produce.json";
import type { Produce } from "./types";
export const catalog = (records as Produce[]).map((p) => withVolume(p));
export function normalizeQuery(value: string) {
  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("en-US")
    .replace(/\s+/g, " ");
}
export function findProduce(value: string): Produce | undefined {
  const query = normalizeQuery(value);
  return catalog.find((p) =>
    [p.id, p.name, p.plural, ...p.aliases].some(
      (n) => normalizeQuery(n) === query,
    ),
  );
}
export function validQuery(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= 2 &&
    value.length <= 70 &&
    /^[\p{L}\p{M}\s'-]+$/u.test(value)
  );
}
