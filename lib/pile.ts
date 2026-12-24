export type PileItem = {
  x: number;
  y: number;
  size: number;
  angle: number;
  view: number;
  fraction: number;
  depth: number;
};

function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}

// A shallow tray keeps small quantities countable. These projected base
// positions leave the front-most spot for the cut piece if one is needed.
const contacts: Record<number, number[][]> = {
  1: [[200, 237, 0]],
  2: [
    [144, 222, -7],
    [259, 240, 8],
  ],
  3: [
    [142, 205, -8],
    [256, 215, 6],
    [201, 253, -3],
  ],
  4: [
    [183, 180, 3],
    [134, 219, -9],
    [254, 211, 6],
    [209, 248, -4],
  ],
  5: [
    [163, 177, -6],
    [240, 187, 8],
    [124, 230, -9],
    [272, 220, 10],
    [197, 246, 3],
  ],
  6: [
    [192, 146, 3],
    [126, 196, -5],
    [252, 185, 11],
    [100, 231, -10],
    [282, 227, 12],
    [196, 250, -6],
  ],
};
function onTray(count: number, length: number, itemMl: number) {
  const total = Math.ceil(count),
    whole = Math.floor(count);
  const fraction = Number((count - whole).toPrecision(12));
  const pixelsPerCm = Math.min(
    19,
    (itemMl >= 3400 && total === 1 ? 196 : total <= 3 ? 127 : 125 - 5 * total) /
      length,
  );
  const size = (length * pixelsPerCm) / 0.65;
  const items: PileItem[] = [];
  for (let i = 0; i < total; i++) {
    const cut = i === whole && fraction > 0;
    const [x, base, angle] = contacts[total][i];
    items.push({
      x,
      y: base,
      size,
      depth: base,
      view: cut ? 0 : i % 4,
      angle: cut ? -2 : angle,
      fraction: cut ? fraction : 1,
    });
  }
  return {
    items,
    whole,
    fraction,
    pixelsPerCm,
    containerScale: total === 1 ? 0.83 : 0.98,
  };
}

// Dense piles use jittered layers of decreasing radius. Each point still
// represents exactly one item. Avoid quadratic contact searches on a phone.
export function denseLayout(total: number, diameter: number, length: number) {
  const random = randomGenerator(2813);
  const radius = Math.cbrt(total) * 0.86;
  const layers = Math.ceil(total / (Math.PI * radius * radius * 0.69));
  const weights = Array.from({ length: layers }, (_, l) =>
    Math.max(0.05, 1 - (l / layers) ** 2),
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  const px = Math.min(
    153 / (radius + length / diameter),
    145 / (layers * 0.74 + radius * 0.45 + length / diameter),
  );
  const items: PileItem[] = [];
  for (let layer = 0; layer < layers; layer++) {
    const n =
      layer === layers - 1
        ? total - items.length
        : Math.round((total * weights[layer]) / sum);
    const offset = random() * Math.PI * 2;
    for (let j = 0; j < n; j++) {
      const angle = j * 2.39996323 + offset;
      const r = radius * Math.sqrt((weights[layer] * (j + 0.5)) / n);
      const x = r * Math.cos(angle) + (random() - 0.5) * 0.49,
        z = r * Math.sin(angle) + (random() - 0.5) * 0.49;
      const h = layer * 0.74 + (random() - 0.5) * 0.39;
      items.push({
        x: 200 + x * px,
        y: 211 + (z * 0.42 - h) * px,
        size: ((length / diameter) * px) / 0.65,
        angle: random() * 64 - 32,
        view: j % 4,
        fraction: 1,
        depth: z + h * 0.42,
      });
    }
  }
  items.sort((a, b) => a.depth - b.depth);
  return {
    items,
    pixelsPerCm: px / diameter,
    containerScale: 0.98,
    whole: total,
    fraction: 0,
  };
}

// Drop individual spheres into a basin. Contact height and depth ordering create
// a settled pile; no rows, tiling, quantity caps, or grouped representations.
export function layoutPile(
  count: number,
  itemVolumeMl: number,
  longestDimensionCm?: number,
) {
  if (
    !Number.isFinite(count) ||
    count < 0 ||
    !Number.isFinite(itemVolumeMl) ||
    itemVolumeMl <= 0
  )
    throw new Error("Invalid pile quantity.");
  const total = Math.ceil(count);
  const random = randomGenerator(7419);
  const diameter = Math.cbrt((6 * itemVolumeMl) / Math.PI);
  const radius = diameter / 2;
  const imageDiameter =
    longestDimensionCm &&
    Number.isFinite(longestDimensionCm) &&
    longestDimensionCm > 0
      ? longestDimensionCm
      : diameter;
  const imageRadius = Math.max(radius, imageDiameter / 2);
  if (Object.hasOwn(contacts, total))
    return onTray(count, imageDiameter, itemVolumeMl);
  if (total >= 350 && count === total)
    return denseLayout(total, diameter, imageDiameter);
  const basin = diameter * Math.max(0.65, Math.cbrt(Math.max(1, total)) * 0.82);
  const settled: {
    x: number;
    z: number;
    h: number;
    angle: number;
    view: number;
    fraction: number;
  }[] = [];
  const cells = new Map<string, number[]>();
  const cellKey = (x: number, z: number) =>
    `${Math.floor(x / diameter)},${Math.floor(z / diameter)}`;
  for (let index = 0; index < total; index++) {
    let best = { x: 0, z: 0, h: Infinity, score: Infinity };
    for (let candidate = 0; candidate < 32; candidate++) {
      const theta = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * Math.max(0, basin - radius * 0.5);
      const x = Math.cos(theta) * distance;
      const z = Math.sin(theta) * distance;
      let h = radius * 0.72 + diameter * 0.12 * (distance / basin) ** 2;
      const gx = Math.floor(x / diameter),
        gz = Math.floor(z / diameter);
      for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
          for (const otherIndex of cells.get(`${gx + dx},${gz + dz}`) ?? []) {
            const other = settled[otherIndex];
            const horizontal = (other.x - x) ** 2 + (other.z - z) ** 2;
            if (horizontal < diameter ** 2 * 0.88)
              h = Math.max(
                h,
                other.h + Math.sqrt(diameter ** 2 * 0.88 - horizontal),
              );
          }
        }
      const score = h + diameter * 0.28 * (distance / basin) ** 2;
      if (score < best.score) best = { x, z, h, score };
    }
    settled.push({
      ...best,
      angle: (random() - 0.5) * 51,
      view: index % 4,
      fraction: index === total - 1 && count % 1 ? count % 1 : 1,
    });
    const key = cellKey(best.x, best.z);
    const bucket = cells.get(key) ?? [];
    bucket.push(index);
    cells.set(key, bucket);
  }
  const highest = settled.reduce((h, item) => Math.max(h, item.h), diameter);
  const pixelsPerCm = Math.min(
    15,
    150 / (basin + imageRadius),
    155 / (highest + imageRadius),
  );
  const containerScale = Math.min(
    1,
    Math.max(0.38, ((basin + imageRadius) * pixelsPerCm) / 166),
  );
  const items: PileItem[] = settled
    .map((item) => ({
      x: 200 + item.x * pixelsPerCm,
      y: 205 + (item.z * 0.48 - item.h * 0.83) * pixelsPerCm,
      size: (imageDiameter * pixelsPerCm) / 0.65,
      angle: item.angle,
      view: item.view,
      fraction: item.fraction,
      depth: item.z * 0.83 + item.h * 0.48,
    }))
    .sort((a, b) => b.fraction - a.fraction || a.depth - b.depth);
  const last = items.at(-1);
  if (last && last.fraction < 1) {
    last.view = 0;
    last.angle = -3;
    last.x = 200;
  }
  return {
    items,
    containerScale,
    pixelsPerCm,
    whole: Math.floor(count),
    fraction: count % 1,
  };
}
