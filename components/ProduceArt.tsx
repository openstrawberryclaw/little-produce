import { useId } from "react";
import { validShape } from "@/lib/volume";
import type { Shape } from "@/data/produce-profiles";
import type { Produce } from "@/lib/types";

// Outlines are centered on (95, 95). A custom item gets a recognizable
// silhouette, proportions and skin without a remote image or an emoji.
const paths: Record<Shape, string> = {
  round: "M95 34 C17 22 9 161 94 156 C181 160 177 25 95 34Z",
  oval: "M95 33 C164 30 163 161 95 157 C28 161 26 32 95 33Z",
  berry:
    "M94 36 C137 28 162 61 154 97 Q149 140 95 155 Q44 139 36 95 C29 59 53 29 94 36Z",
  pear: "M95 34 C121 34 114 64 133 83 C170 128 137 157 95 157 C39 158 30 120 57 84 C76 60 70 35 95 34Z",
  curved: "M105 34 C134 84 111 139 52 152 Q43 156 43 144 Q91 109 84 37Z",
  tapered: "M65 46 Q63 30 96 34 Q128 34 123 53 Q113 122 93 157 Q75 132 65 46Z",
  cylinder:
    "M72 51 C72 27 116 27 117 51 C122 92 112 115 117 139 C115 164 71 162 72 138 Q66 94 72 51Z",
  pepper:
    "M95 41 Q139 23 142 72 Q144 141 123 150 Q113 157 107 149 Q95 161 80 149 Q53 160 47 84 Q44 20 95 41Z",
  ribbed:
    "M95 38 Q67 28 54 46 C15 56 23 141 54 146 Q65 158 95 154 Q124 160 136 146 C175 130 167 47 133 45 Q111 29 95 38Z",
  root: "M94 34 Q141 32 139 83 Q148 122 113 150 Q70 168 51 126 Q34 78 64 53 Q71 35 94 34Z",
  bulb: "M90 31 Q83 48 59 61 C19 92 41 151 95 155 C168 148 164 77 126 60 Q107 48 101 31Z",
  crown:
    "M77 152 L72 113 C33 125 13 80 47 69 C43 47 62 35 77 41 Q98 19 118 43 Q153 40 147 70 C181 106 149 124 117 115 L112 152Z",
  leafy:
    "M92 155 C70 147 20 109 46 76 Q29 44 71 50 Q94 14 118 43 Q161 38 144 81 Q169 116 92 155Z",
  blade: "M94 155 Q25 113 95 32 Q166 109 94 155Z",
  pod: "M95 32 C126 59 121 123 79 158 Q69 160 72 150 Q90 98 74 59 Q71 40 95 32Z",
  mushroom:
    "M71 150 Q83 128 78 108 C9 120 31 36 95 35 C157 34 178 116 111 108 Q108 127 119 150 Q100 162 71 150Z",
};
export function ProduceArt({
  produce,
  view = 0,
}: {
  produce: Produce;
  view?: number;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const shape = validShape(produce.shape) ? produce.shape : "round";
  const c = /^#[a-f0-9]{6}$/i.test(produce.color) ? produce.color : "#89a341";
  const leaf = ["leafy", "blade", "crown"].includes(shape);
  const stem = !leaf && !["mushroom", "root"].includes(shape);
  const axes = produce.dimensionsCm ?? [7, 7, 7];
  const sizes = [...axes].sort((a, b) => b - a);
  const ratio = sizes[1] / sizes[0];
  const nominal = {
    round: 1,
    oval: 0.8,
    berry: 1,
    pear: 0.83,
    curved: 0.55,
    tapered: 0.46,
    cylinder: 0.37,
    pepper: 0.8,
    ribbed: 1,
    root: 0.77,
    bulb: 0.9,
    crown: 1,
    leafy: 0.8,
    blade: 0.6,
    pod: 0.35,
    mushroom: 1,
  };
  const xScale = Math.min(1.15, Math.max(0.35, ratio / nominal[shape]));
  return (
    <g
      data-illustration="local"
      transform={`translate(95 95) scale(${view % 2 ? -xScale : xScale} 1) translate(-95 -95)`}
    >
      <defs>
        <radialGradient id={`skin${id}`} cx="32%" cy="27%" r="76%">
          <stop stopColor="#fff6c2" stopOpacity=".66" />
          <stop offset=".48" stopColor="#fffbee" stopOpacity=".03" />
          <stop offset=".82" stopColor="#4b200d" stopOpacity=".16" />
          <stop offset="1" stopColor="#281a12" stopOpacity=".4" />
        </radialGradient>
        <clipPath id={`edge${id}`}>
          <path d={paths[shape]} />
        </clipPath>
      </defs>
      <path d={paths[shape]} fill={c} stroke={c} strokeWidth="1.6" />
      <g clipPath={`url(#edge${id})`}>
        {(leaf ||
          ["pepper", "ribbed", "bulb"].includes(shape) ||
          ["striped", "ridged"].includes(produce.texture ?? "")) &&
          [-2, -1, 0, 1, 2].map((n) => (
            <path
              key={n}
              d={`M95 158 Q${94 + 43 * n} 102 ${leaf ? 95 + 26 * n : 95} 34`}
              fill="none"
              stroke={leaf ? "#f0efbd" : "#402317"}
              strokeWidth={produce.texture === "striped" ? 6 : 2.6}
              opacity={leaf ? 0.43 : 0.2}
            />
          ))}
        {Array.from({ length: 47 }, (_, n) => {
          const x = 34 + ((n * 43 + view * 7) % 122),
            y = 32 + ((n * 67 + view * 11) % 121);
          const r =
            produce.texture === "bumpy"
              ? 9
              : produce.texture === "spotted"
                ? 3.4
                : 1;
          return (
            <circle
              key={n}
              cx={x}
              cy={y}
              r={r}
              fill={n % 3 ? "#fff2bf" : "#512a17"}
              opacity={n % 3 ? 0.21 : 0.24}
            />
          );
        })}
        <rect width="190" height="190" fill={`url(#skin${id})`} />
        <path
          d="M64 80Q66 57 86 54"
          stroke="#fff6db"
          fill="none"
          strokeWidth="6"
          opacity=".42"
          strokeLinecap="round"
        />
      </g>
      {stem && (
        <g transform={`rotate(${view * 8 - 13} 95 40)`}>
          <path
            d="M94 40 Q98 30 92 20"
            stroke="#6c572d"
            strokeLinecap="round"
            strokeWidth="5"
            fill="none"
          />
          <path d="M95 35Q109 10 132 20Q122 40 95 35" fill="#699342" />
          <path d="M95 35L124 21" stroke="#bcd276" strokeWidth="1.5" />
        </g>
      )}
    </g>
  );
}
