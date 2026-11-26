import { useId, useMemo } from "react";
import { countForVolume } from "@/lib/pregnancy";
import { layoutPile } from "@/lib/pile";
import { withVolume } from "@/lib/volume";
import type { Produce } from "@/lib/types";
import { ProduceArt } from "./ProduceArt";
import { ReceptacleBack, ReceptacleFront, receptacleFor } from "./Receptacle";

export function ProduceScene({
  produce,
  volumeMl,
}: {
  produce: Produce;
  volumeMl: number | null;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { quantity, pile } = useMemo(() => {
    const itemVolume = withVolume(produce).volumeMl;
    const quantity = volumeMl ? countForVolume(volumeMl, itemVolume) : null;
    const count = quantity ? quantity.count || quantity.raw : 0;
    return { quantity, pile: layoutPile(count, itemVolume) };
  }, [produce, volumeMl]);
  const kind =
    pile.items.length > 0 && pile.items.length <= 3
      ? "tray"
      : receptacleFor(produce);
  const label = quantity
    ? `${quantity.label.toLowerCase()} ${quantity.count === 1 ? produce.name : produce.plural}`
    : `Empty ${kind}. Size comparisons begin at week 8`;
  const containerTransform = `translate(200 215) scale(${pile.containerScale}) translate(-200 -215)`;
  return (
    <svg
      className="quantity-scene"
      viewBox="0 0 400 320"
      role="img"
      aria-label={
        quantity ? `${label} piled in a ${kind}, by volume.` : `${label}.`
      }
    >
      <defs>
        <g id={`fruit-${id}`}>
          <ProduceArt produce={produce} inSvg />
        </g>
        <clipPath id={`fraction-${id}`}>
          <rect
            x="0"
            y={160 - pile.fraction * 140}
            width="190"
            height={pile.fraction * 140 + 20}
          />
        </clipPath>
        <filter
          id={`shadow-${id}`}
          x="-30%"
          y="-30%"
          width="160%"
          height="160%"
        >
          <feDropShadow
            dx="1"
            dy="3"
            stdDeviation="2"
            floodColor="#3c291c"
            floodOpacity=".22"
          />
        </filter>
      </defs>
      <g transform={containerTransform}>
        <ReceptacleBack kind={kind} />
      </g>
      {pile.items.map((item, index) => (
        <g
          key={index}
          transform={`translate(${item.x} ${item.y}) rotate(${item.angle}) scale(${(item.flip * item.size) / 190} ${item.size / 190}) translate(-95 -100)`}
          data-item-fraction={item.fraction}
        >
          {item.fraction < 1 ? (
            <use
              href={`#fruit-${id}`}
              clipPath={`url(#fraction-${id})`}
              filter={
                pile.items.length < 400 ? `url(#shadow-${id})` : undefined
              }
            />
          ) : (
            <use
              href={`#fruit-${id}`}
              filter={
                pile.items.length < 400 ? `url(#shadow-${id})` : undefined
              }
            />
          )}
        </g>
      ))}
      <g transform={containerTransform}>
        <ReceptacleFront kind={kind} id={id} />
      </g>
      {quantity && (
        <g
          className="scene-scale"
          aria-hidden="true"
          fill="#687260"
          stroke="#a0a690"
          strokeWidth="1.5"
        >
          <path
            d={`M28 291v-5m0 2h${pile.pixelsPerCm * 5}m0 -2v5`}
            fill="none"
          />
          <text
            x={28 + pile.pixelsPerCm * 2.5}
            y="307"
            textAnchor="middle"
            stroke="none"
            fontSize="12"
          >
            5 cm
          </text>
        </g>
      )}
    </svg>
  );
}
