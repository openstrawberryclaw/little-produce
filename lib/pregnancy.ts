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
export function countForWeight(grams: number, itemGrams: number) {
  if (
    !Number.isFinite(grams) ||
    grams <= 0 ||
    !Number.isFinite(itemGrams) ||
    itemGrams < 0.01 ||
    itemGrams > 100000
  )
    throw new Error("Use a weight between 0.01 and 100,000 grams.");
  const raw = grams / itemGrams;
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
export function sceneForCount(count: number) {
  if (!Number.isFinite(count) || count < 0)
    throw new Error("Count must be finite and nonnegative.");
  const whole = Math.floor(count);
  const fraction = count - whole;
  const items = whole + (fraction > 0 ? 1 : 0);
  const rowCount = Math.max(1, Math.ceil(Math.sqrt(items / 2)));
  // Pack the exact quantity into an oval, keeping every item in one scene.
  const widths = Array.from({ length: rowCount }, (_, row) =>
    Math.sqrt(1 - ((2 * (row + 0.5)) / rowCount - 1) ** 2),
  );
  const totalWidth = widths.reduce((sum, width) => sum + width, 0);
  const shares = widths.map((width) => (items * width) / totalWidth);
  const lengths = shares.map(Math.floor);
  const remaining = items - lengths.reduce((sum, length) => sum + length, 0);
  shares
    .map((share, index) => ({ index, remainder: share - lengths[index] }))
    .sort((a, b) => b.remainder - a.remainder)
    .slice(0, remaining)
    .forEach(({ index }) => lengths[index]++);
  const cell = Math.min(
    104,
    304 / Math.max(1, ...lengths),
    176 / (1 + (rowCount - 1) * 0.82),
  );
  const height = cell * (1 + (rowCount - 1) * 0.82);
  const lastRow = lengths.findLastIndex((length) => length > 0);
  return {
    whole,
    fraction,
    cell,
    rows: lengths.map((length, index) => ({
      whole: length - (fraction > 0 && index === lastRow ? 1 : 0),
      fraction: index === lastRow ? fraction : 0,
      x: 200 - (length * cell) / 2,
      y: 174 - height / 2 + index * cell * 0.82,
    })),
  };
}
