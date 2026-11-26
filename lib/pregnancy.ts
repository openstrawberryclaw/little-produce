const DAY = 86_400_000;
export const WEIGHT_SOURCE =
  "https://embryology.med.unsw.edu.au/embryology/index.php?title=Fetal_Development";
// UNSW's gestational-age table, in grams. Weeks 1–7 intentionally have no weight.
const weights = [
  1, 2, 4, 7, 14, 23, 43, 70, 100, 140, 190, 240, 300, 360, 430, 501, 600, 660,
  760, 875, 1005, 1153, 1319, 1502, 1702, 1918, 2146, 2383, 2622, 2859, 3083,
  3288, 3462, 3597, 3685,
];
export function weightAtWeek(week: number): number | null {
  if (!Number.isInteger(week) || week < 1 || week > 42)
    throw new Error("Week must be between 1 and 42.");
  return week < 8 ? null : weights[week - 8];
}
export function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return year >= 1900 &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}
function calendarDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY;
}
export function pregnancyAt(dueDate: string, today = new Date()) {
  const date = parseDate(dueDate);
  if (!date) throw new Error("Choose a valid due date.");
  const remainingDays = calendarDay(date) - calendarDay(today);
  const age = 280 - remainingDays;
  return {
    week: Math.max(1, Math.min(42, Math.floor(age / 7))),
    days: Math.max(0, age % 7),
    remainingDays,
    before: age < 0,
    past: remainingDays < 0,
    beyond: age > 294,
  };
}
export function validateDueDate(value: string, today = new Date()) {
  if (!parseDate(value)) return "Choose a valid due date.";
  const { remainingDays } = pregnancyAt(value, today);
  return remainingDays < -56 || remainingDays > 420
    ? "Please check the year and date."
    : null;
}
export function countForVolume(volumeMl: number, itemVolumeMl: number) {
  if (
    !Number.isFinite(volumeMl) ||
    volumeMl <= 0 ||
    !Number.isFinite(itemVolumeMl) ||
    itemVolumeMl < 0.1 ||
    itemVolumeMl > 100000
  )
    throw new Error("Invalid produce volume.");
  const raw = volumeMl / itemVolumeMl;
  const count =
    raw < 0.1 ? 0 : raw < 10 ? Math.round(raw * 10) / 10 : Math.round(raw);
  return {
    raw,
    count,
    label:
      raw < 0.1
        ? "Less than 0.1"
        : new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(
            count,
          ),
  };
}

// 10–14: NICHD Fetal 3D Study, table 8 median embryo volumes (mL).
// 8–9: backward geometric estimate; 15–19: geometric interpolation.
// 20–42: invert Kacem's published EFW = 1.2083 * FBV^0.9815 model.
export function volumeAtWeek(week: number): number | null {
  const weight = weightAtWeek(week);
  if (weight === null) return null;
  if (week < 10) return 3.7 / 2 ** (10 - week);
  if (week <= 14) return [3.7, 7.4, 14.6, 23.6, 36.7][week - 10];
  const at20 = (weightAtWeek(20)! / 1.2083) ** (1 / 0.9815);
  if (week < 20) return 36.7 * (at20 / 36.7) ** ((week - 14) / 6);
  return (weight / 1.2083) ** (1 / 0.9815);
}
