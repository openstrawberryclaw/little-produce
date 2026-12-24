import { findProduce } from "./catalog";
import { hasPhotos, photoUrl } from "./photos";
import { withVolume } from "./volume";
import type { Produce } from "./types";
const KEY = "little-produce.preferences.v1";
export type Preferences = { dueDate: string; produce: Produce };
export function savePreferences(value: Preferences): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function loadPreferences(): Preferences | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (
      !data ||
      typeof data.dueDate !== "string" ||
      !data.produce ||
      typeof data.produce.id !== "string" ||
      typeof data.produce.name !== "string" ||
      typeof data.produce.plural !== "string"
    )
      return null;
    const bundled = findProduce(data.produce.id);
    if (bundled) return { dueDate: data.dueDate, produce: bundled };
    // Cached user preferences cannot introduce external images or links.
    if (
      data.produce.imageUrl &&
      !/^\/api\/art\/[a-z0-9-]+(?:\?v=[234])?$/.test(data.produce.imageUrl)
    )
      delete data.produce.imageUrl;
    if (
      data.produce.sourceUrl &&
      !/^https:\/\/fdc\.nal\.usda\.gov\//.test(data.produce.sourceUrl)
    )
      data.produce.sourceUrl = null;
    if (
      !hasPhotos(data.produce) ||
      data.produce.imageUrl !== photoUrl(data.produce.id)
    ) {
      delete data.produce.imageUrl;
      data.produce.artStatus = "missing";
    }
    return { ...data, produce: withVolume(data.produce) };
  } catch {
    return null;
  }
}
export function clearPreferences() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* Memory-only sessions still work. */
  }
}
