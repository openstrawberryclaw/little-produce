import type { Produce } from "@/lib/types";

export type ReceptacleKind = "bowl" | "basket" | "tray";

export function receptacleFor(produce: Produce): ReceptacleKind {
  const name = `${produce.id} ${produce.name}`.toLowerCase();
  if (/berr|grape\b|cherr|pea\b|bean\b|olive|kumquat|currant/.test(name))
    return "bowl";
  if (
    ["carrot", "leaf", "potato"].includes(produce.kind) ||
    /melon|pumpkin|squash|pineapple|cabbage|lettuce|broccoli|cauliflower|corn|cucumber|zucchini|eggplant|aubergine|pepper|onion|garlic|radish|beet|turnip|celery|asparagus|leek|artichoke/.test(
      name,
    )
  )
    return "tray";
  return "basket";
}

export function ReceptacleBack({ kind }: { kind: ReceptacleKind }) {
  return (
    <g aria-hidden="true">
      <ellipse
        cx="200"
        cy={kind === "tray" ? 272 : 302}
        rx="156"
        ry="12"
        fill="#52472f"
        opacity=".08"
      />
      {kind === "basket" && (
        <path
          d="M63 163C57 13 343 13 337 163"
          fill="none"
          stroke="#b89461"
          strokeWidth="13"
        />
      )}
      <ellipse
        cx="200"
        cy="174"
        rx="178"
        ry="94"
        fill={
          kind === "bowl"
            ? "#bfd0b8"
            : kind === "basket"
              ? "#c4a374"
              : "#dcc7a6"
        }
      />
      <ellipse
        cx="200"
        cy="174"
        rx="166"
        ry="83"
        fill={
          kind === "bowl"
            ? "#f0f5e9"
            : kind === "basket"
              ? "#f0dfc1"
              : "#f7eddb"
        }
      />
    </g>
  );
}

export function ReceptacleFront({
  kind,
  id,
}: {
  kind: ReceptacleKind;
  id: string;
}) {
  if (kind === "tray")
    return (
      <path
        d="M22 174C22 226 102 268 200 268S378 226 378 174"
        fill="none"
        stroke="#bda47e"
        strokeWidth="7"
        aria-hidden="true"
      />
    );
  const body =
    "M22 174C22 226 102 268 200 268S378 226 378 174L351 239C326 288 274 304 200 304S74 288 49 239Z";
  return (
    <g aria-hidden="true">
      <path d={body} fill={kind === "bowl" ? "#b6c9ac" : "#c8a270"} />
      {kind === "basket" && (
        <>
          <defs>
            <clipPath id={`weave-${id}`}>
              <path d={body} />
            </clipPath>
          </defs>
          <g
            clipPath={`url(#weave-${id})`}
            fill="none"
            stroke="#9f784a"
            strokeWidth="3"
            opacity=".5"
          >
            {[76, 106, 136, 168, 200, 232, 264, 294, 324].map((x) => (
              <path key={x} d={`M${x} 225L${200 + (x - 200) * 0.8} 310`} />
            ))}
            {[246, 263, 280, 297].map((y) => (
              <path key={y} d={`M40 ${y}Q200 ${y + 22} 360 ${y}`} />
            ))}
          </g>
        </>
      )}
      <path
        d="M22 174C22 226 102 268 200 268S378 226 378 174"
        fill="none"
        stroke={kind === "bowl" ? "#8da781" : "#b18a57"}
        strokeWidth="7"
        strokeLinecap="round"
      />
      {kind === "bowl" && (
        <path
          d="M95 271Q132 292 180 291"
          fill="none"
          stroke="#e0ead8"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
