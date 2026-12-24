import type { Produce } from "@/lib/types";
import { bundledPhoto } from "@/lib/photos";

const interiors: Record<string, string> = {
  watermelon: "#f75d5e",
  "mini-watermelon": "#fa7866",
  cantaloupe: "#ffa664",
  honeydew: "#dfefac",
  kiwi: "#a6cd4d",
  feijoa: "#e7edbf",
  loquat: "#ffc355",
  tamarillo: "#ff9a47",
  papaya: "#ff9047",
  mango: "#fdb031",
  "dragon-fruit": "#fff7ef",
  tomato: "#f7815f",
  grapefruit: "#f88067",
  mandarin: "#ffc349",
  pineapple: "#ffe67a",
  orange: "#ffbd46",
  lemon: "#ffe980",
  lime: "#dcf193",
  avocado: "#cce365",
  pumpkin: "#ffad32",
  "butternut-squash": "#ffb649",
  carrot: "#ff9d39",
  "sweet-potato": "#fa9959",
  "red-cabbage": "#b467a2",
  beet: "#9f2143",
  peach: "#ffe192",
};
export function section(produce: Produce, fraction: number) {
  const art = bundledPhoto(produce.id);
  const t = Math.max(1, Math.min(9, Math.round(fraction * 10)));
  const slice = art?.cuts[t - 1];
  if (art && slice) {
    const [, , w, h] = art.frames[0],
      k = 123.5 / Math.max(w, h);
    const [y, left, width] = slice;
    return {
      x: 95 + (left + width / 2 - w / 2) * k,
      y: 95 + (y - h / 2) * k,
      rx: (width * k) / 2,
      base: 95 + (h * k) / 2,
    };
  }
  // A spherical cap of height h (diameter units) contains 3h² - 2h³.
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 15; i++) {
    const h = (lo + hi) / 2;
    if (h * h * (3 - 2 * h) < t / 10) lo = h;
    else hi = h;
  }
  const dims = produce.dimensionsCm?.slice().sort((a, b) => b - a);
  return {
    x: 95,
    y: 156 - 122 * lo,
    rx: 120 * Math.sqrt(lo * (1 - lo)) * (dims ? dims[1] / dims[0] : 1),
    base: 156,
  };
}

export function CutFace({
  produce,
  rx,
  x,
  y,
}: {
  produce: Produce;
  rx: number;
  x: number;
  y: number;
}) {
  const id = produce.id;
  const citrus = [
    "orange",
    "lemon",
    "lime",
    "mandarin",
    "grapefruit",
    "clementine",
    "pomelo",
  ].includes(id);
  const melon = id.includes("watermelon");
  const tomato = id.endsWith("tomato") || id === "tamarillo";
  const squash = id.includes("squash") || id === "pumpkin";
  const seeded =
    melon ||
    ["kiwi", "papaya", "dragon-fruit", "cantaloupe", "honeydew"].includes(id);
  const size = rx / 50;
  const fill = tomato
    ? "#e45c46"
    : squash
      ? "#ffb348"
      : Object.hasOwn(interiors, id)
        ? interiors[id]
        : citrus
          ? "#ffdc83"
          : produce.kind === "leaf"
            ? "#d2e7a3"
            : "#ffedbc";
  const speckled = id === "dragon-fruit";
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size} ${size * 0.36})`}
      data-cut-face=""
    >
      <circle r="50" cy="1" fill={produce.color} />
      <circle r="47" fill={melon ? "#f7f3c2" : "#fff5ce"} />
      <circle r={melon ? 42 : 44} fill={fill} />
      {tomato &&
        Array.from({ length: 4 }, (_, i) => (
          <g key={i} transform={`rotate(${90 * i})`}>
            <ellipse cy="-24" rx="14" ry="10" fill="#bc3933" />
            <path
              d="M-8 -25l3 3 M1 -26v4 M7 -26l-2 3"
              stroke="#ffd483"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        ))}
      {squash && (
        <g>
          <circle r="24" fill="#e9912b" />
          {Array.from({ length: 13 }, (_, i) => (
            <ellipse
              key={i}
              cy={14 + (i % 3) * 2}
              rx="2.4"
              ry="5"
              transform={`rotate(${i * 27.6})`}
              fill="#ffe7a9"
            />
          ))}
        </g>
      )}
      {id === "coconut" && (
        <g>
          <circle r="47" fill="#fffcef" />
          <circle r="33" fill="#d8ccc2" />
          <ellipse cy="3" rx="31" ry="30" fill="#f2e8d7" />
        </g>
      )}
      {citrus &&
        Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d="M0 0L0 -44"
            transform={`rotate(${i * 36})`}
            stroke="#fff5c9"
            strokeWidth="1.8"
          />
        ))}
      {seeded &&
        Array.from({ length: speckled ? 49 : 14 }, (_, i) => {
          const r = melon
            ? 28
            : id === "kiwi"
              ? 18
              : speckled
                ? Math.sqrt(i) * 5.8
                : 12;
          return (
            <ellipse
              key={i}
              cy={r + (i % 4)}
              rx={speckled ? 0.9 : 1.45}
              ry={speckled ? 1.4 : 3.1}
              fill={
                id === "cantaloupe" || id === "honeydew" ? "#c48848" : "#523227"
              }
              transform={`rotate(${speckled ? i * 137.51 : (i * 360) / 14})`}
            />
          );
        })}
      {id === "avocado" || id === "mango" ? (
        <ellipse
          rx="19"
          ry="22"
          fill={id === "avocado" ? "#ab693f" : "#ffe287"}
        />
      ) : (
        !seeded && <circle r={citrus ? 5 : 8} fill="#fff6d5" opacity=".77" />
      )}
      <path
        d="M-38 -15Q-14 -53 28 -30"
        fill="none"
        stroke="white"
        opacity=".32"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}
