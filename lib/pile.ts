export type PileItem = {
  x: number;
  y: number;
  size: number;
  angle: number;
  flip: number;
  fraction: number;
  depth: number;
};

function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}

// Drop individual spheres into a basin. Contact height and depth ordering create
// a settled pile; no rows, tiling, quantity caps, or grouped representations.
export function layoutPile(count: number, itemVolumeMl: number) {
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
  const basin = diameter * Math.max(0.65, Math.cbrt(Math.max(1, total)) * 0.66);
  const settled: {
    x: number;
    z: number;
    h: number;
    angle: number;
    flip: number;
    fraction: number;
  }[] = [];
  const cells = new Map<string, number[]>();
  const cellKey = (x: number, z: number) =>
    `${Math.floor(x / diameter)},${Math.floor(z / diameter)}`;
  for (let index = 0; index < total; index++) {
    let best = { x: 0, z: 0, h: Infinity, score: Infinity };
    for (let candidate = 0; candidate < 14; candidate++) {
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
      angle: (random() - 0.5) * 140,
      flip: random() > 0.5 ? 1 : -1,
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
    150 / (basin + radius),
    155 / (highest + radius),
  );
  const containerScale = Math.min(
    1,
    Math.max(0.38, ((basin + radius) * pixelsPerCm) / 166),
  );
  const items: PileItem[] = settled
    .map((item) => ({
      x: 200 + item.x * pixelsPerCm,
      y: 205 + (item.z * 0.48 - item.h * 0.83) * pixelsPerCm,
      size: (diameter * pixelsPerCm) / 0.65,
      angle: item.angle,
      flip: item.flip,
      fraction: item.fraction,
      depth: item.z * 0.83 + item.h * 0.48,
    }))
    .sort((a, b) => a.depth - b.depth);
  return {
    items,
    containerScale,
    pixelsPerCm,
    whole: Math.floor(count),
    fraction: count % 1,
  };
}
