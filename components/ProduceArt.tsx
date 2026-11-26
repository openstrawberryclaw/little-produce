import type { Produce } from "@/lib/types";
import { useId, useState } from "react";
import Image from "next/image";

function GeneratedArt({ produce }: { produce: Produce }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span className="generated-fallback" aria-hidden="true">
        {produce.emoji}
      </span>
    );
  return (
    <Image
      src={produce.imageUrl!}
      width={180}
      height={180}
      alt=""
      className="produce-art generated"
      onError={() => setFailed(true)}
    />
  );
}

function SvgGeneratedArt({ produce }: { produce: Produce }) {
  const filterId = `cutout-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [failed, setFailed] = useState(false);
  return failed ? (
    <text x="95" y="125" textAnchor="middle" fontSize="110">
      {produce.emoji}
    </text>
  ) : (
    <g>
      <defs>
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -20 -20 -20 58.8 0"
          />
        </filter>
      </defs>
      <image
        href={produce.imageUrl}
        width="190"
        height="190"
        filter={`url(#${filterId})`}
        onError={() => setFailed(true)}
      />
    </g>
  );
}

export function ProduceArt({
  produce,
  inSvg = false,
}: {
  produce: Produce;
  inSvg?: boolean;
}) {
  const wholePitaya = ["pitaya", "dragon-fruit"].includes(produce.id);
  if (produce.imageUrl && !wholePitaya) {
    // Each asset depicts one item; quantities are composed by the scene, never generated.
    return inSvg ? (
      <SvgGeneratedArt key={produce.imageUrl} produce={produce} />
    ) : (
      <GeneratedArt key={produce.imageUrl} produce={produce} />
    );
  }
  const c = produce.color;
  const leaf = (
    <>
      <path d="M88 46C62 45 54 29 62 22C77 21 91 29 94 42" fill="#5e8556" />
      <path
        d="M94 47C104 23 119 22 129 27C127 43 113 49 98 48"
        fill="#7b9c62"
      />
      <path
        d="M94 49Q90 30 97 18"
        stroke="#6d7041"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
    </>
  );
  let shape;
  if (wholePitaya)
    shape = (
      <>
        <ellipse cx="96" cy="104" rx="57" ry="64" fill="#df4d87" />
        <ellipse cx="80" cy="98" rx="31" ry="49" fill="#ed77a0" opacity=".65" />
        {[
          [59, 58, -35],
          [101, 43, 0],
          [135, 65, 35],
          [47, 101, -60],
          [137, 108, 55],
          [67, 142, -35],
          [109, 148, 20],
          [93, 88, 0],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path
              d="M-10 15Q-13 -8 8 -26Q5 -6 12 11Q3 20 -10 15"
              fill="#79a65c"
            />
            <path d="M-7 12Q-8 -3 6 -22Q0 -3 7 12" fill="#b8cd76" />
          </g>
        ))}
      </>
    );
  else if (produce.id === "strawberry")
    shape = (
      <>
        <path
          d="M34 67C39 43 66 40 90 48C117 37 145 48 148 72C149 100 120 138 96 158C74 159 32 99 34 67"
          fill={c}
        />
        <path
          d="M46 72C43 91 73 135 92 147C63 106 62 68 77 54"
          fill="#ef8f79"
          opacity=".65"
        />
        {[
          [59, 76],
          [89, 78],
          [120, 72],
          [72, 100],
          [108, 98],
          [91, 122],
          [53, 93],
          [128, 92],
        ].map(([x, y], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx="2.4"
            ry="4.3"
            fill="#fff0b3"
            transform={`rotate(-18 ${x} ${y})`}
          />
        ))}
        <path
          d="M91 53L61 57L73 45L57 34L83 40L90 20L99 39L125 28L115 46L140 51L108 58L99 71Z"
          fill="#5a8550"
        />
        <path
          d="M93 47L96 30"
          stroke="#395e3c"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </>
    );
  else if (produce.id === "blueberry" || produce.id === "grape")
    shape = (
      <>
        <circle cx="94" cy="101" r="53" fill={c} />
        <ellipse cx="76" cy="82" rx="25" ry="31" fill="white" opacity=".18" />
        {produce.id === "blueberry" ? (
          <path
            d="M91 51L97 61L109 59L107 70L115 77L101 80L94 90L88 78L75 76L82 66L80 56Z"
            fill="#465477"
          />
        ) : (
          leaf
        )}
      </>
    );
  else if (produce.kind === "carrot")
    shape = (
      <>
        <path
          d="M71 48C87 39 121 47 124 62C113 102 87 148 59 166C58 133 59 77 71 48"
          fill={c}
        />
        <path
          d="M71 66L92 72M68 88L84 93M67 113L77 117"
          stroke="#bd753e"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M91 51C67 38 69 18 74 11C87 19 95 34 97 47M101 48C93 24 103 9 110 6C116 26 111 35 105 49M109 51C118 29 136 24 143 31C132 46 122 51 109 55"
          fill="#688b53"
        />
      </>
    );
  else if (produce.kind === "banana")
    shape = (
      <>
        <path
          d="M130 26C150 62 142 117 100 144C75 161 40 147 32 122C83 135 121 86 123 40Z"
          fill={c}
        />
        <path
          d="M40 126C87 142 134 88 133 49"
          fill="none"
          stroke="#f7db78"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M123 39L122 23L130 21L135 37M32 121L29 129L36 136"
          fill="#776247"
        />
      </>
    );
  else if (produce.id === "avocado")
    shape = (
      <>
        <path
          d="M96 27C117 25 123 63 140 86C172 137 119 169 86 161C32 158 30 116 54 84C72 62 73 29 96 27Z"
          fill="#486d3d"
        />
        <path
          d="M87 43C70 70 44 105 61 133"
          fill="none"
          stroke="#73935b"
          strokeWidth="15"
          strokeLinecap="round"
          opacity=".65"
        />
        <path
          d="M97 29L99 18"
          stroke="#766541"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </>
    );
  else if (produce.kind === "leaf")
    shape = (
      <>
        <path d="M84 114L81 164L106 164L107 114" fill="#9bac68" />
        {[
          [63, 103, -38],
          [119, 103, 38],
          [64, 77, -20],
          [117, 76, 25],
          [91, 61, 0],
        ].map(([x, y, r], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx="24"
            ry="39"
            fill={i % 2 ? "#7b9960" : c}
            stroke="#edf1d8"
            strokeWidth="2"
            transform={`rotate(${r} ${x} ${y})`}
          />
        ))}
      </>
    );
  else if (produce.kind === "potato")
    shape = (
      <>
        <path
          d="M56 53C80 36 105 40 118 61C142 63 154 92 141 118C123 159 73 163 47 137C21 111 27 78 56 53"
          fill={c}
        />
        {[
          [67, 71],
          [107, 90],
          [57, 110],
          [93, 138],
          [126, 117],
        ].map(([x, y], i) => (
          <path
            key={i}
            d={`M${x} ${y}l3 3`}
            stroke="#9b784e"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
      </>
    );
  else
    shape = (
      <>
        <path
          d={
            produce.kind === "pear"
              ? "M93 34C115 34 110 65 136 92C174 141 125 166 91 163C50 164 19 139 48 97C73 64 69 37 93 34"
              : "M93 57C127 30 163 62 153 108C147 147 122 165 96 153C68 168 35 144 31 104C24 61 60 32 93 57"
          }
          fill={c}
        />
        <path
          d="M53 72Q37 108 64 133"
          stroke="white"
          strokeWidth="10"
          opacity=".25"
          fill="none"
          strokeLinecap="round"
        />
        {leaf}
      </>
    );
  const drawing = (
    <>
      <ellipse cx="94" cy="170" rx="47" ry="7" fill="#526b3e" opacity=".08" />
      {shape}
    </>
  );
  if (inSvg) return drawing;
  return (
    <svg
      className="produce-art"
      viewBox="0 0 190 190"
      fill="none"
      aria-hidden="true"
    >
      {drawing}
    </svg>
  );
}
