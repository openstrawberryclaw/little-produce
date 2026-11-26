import { useId } from "react";
import { countForWeight, sceneForCount } from "@/lib/pregnancy";
import type { Produce } from "@/lib/types";
import { ProduceArt } from "./ProduceArt";
import { ReceptacleBack, ReceptacleFront, receptacleFor } from "./Receptacle";

export function ProduceScene({
  produce,
  grams,
}: {
  produce: Produce;
  grams: number | null;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const quantity =
    grams && produce.grams ? countForWeight(grams, produce.grams) : null;
  const scene = sceneForCount(quantity ? quantity.count || quantity.raw : 0);
  const kind = receptacleFor(produce);
  const label = quantity
    ? `${quantity.label.toLowerCase()} ${quantity.count === 1 ? produce.name : produce.plural}`
    : `Empty ${kind}. ${grams ? "Enter an item weight to see the comparison" : "Weight comparisons begin at week 8"}`;
  return (
    <svg
      className="quantity-scene"
      viewBox="0 40 400 280"
      role="img"
      aria-label={
        quantity
          ? `${label} in a ${kind}. Each picture is one ${produce.name}${scene.fraction ? ", with a partial picture for the remaining fraction" : ""}.`
          : `${label}.`
      }
    >
      <defs>
        <pattern
          id={`items-${id}`}
          patternUnits="userSpaceOnUse"
          width={scene.cell}
          height={scene.cell}
          viewBox="0 0 190 190"
        >
          <ProduceArt produce={produce} inSvg />
        </pattern>
        <clipPath id={`fraction-${id}`}>
          <rect
            x="0"
            y={(1 - scene.fraction) * scene.cell}
            width={scene.cell}
            height={scene.fraction * scene.cell}
          />
        </clipPath>
      </defs>
      <ReceptacleBack kind={kind} />
      {scene.rows.map((row, index) => (
        <g key={index} transform={`translate(${row.x} ${row.y})`}>
          {row.whole > 0 && (
            <rect
              data-item-count={row.whole}
              width={row.whole * scene.cell}
              height={scene.cell}
              fill={`url(#items-${id})`}
            />
          )}
          {row.fraction > 0 && (
            <g
              transform={`translate(${row.whole * scene.cell} 0)`}
              data-item-fraction={row.fraction}
            >
              <rect
                width={scene.cell}
                height={scene.cell}
                fill={`url(#items-${id})`}
                opacity=".12"
              />
              <rect
                width={scene.cell}
                height={scene.cell}
                fill={`url(#items-${id})`}
                clipPath={`url(#fraction-${id})`}
              />
            </g>
          )}
        </g>
      ))}
      <ReceptacleFront kind={kind} id={id} />
    </svg>
  );
}
