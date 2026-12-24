import { useId, useMemo } from "react";
import { countForVolume } from "@/lib/pregnancy";
import { layoutPile } from "@/lib/pile";
import { withVolume } from "@/lib/volume";
import type { Produce } from "@/lib/types";
import { PhotoArt } from "./PhotoArt";
import { Pineapple, pineappleTray } from "./Pineapple";
import { PhotoContainer, containerPileOffset } from "./PhotoContainer";
import { receptacleFor } from "./Receptacle";

export function ProduceScene({
  produce,
  volumeMl,
  onPhotoError,
}: {
  produce: Produce;
  volumeMl: number | null;
  onPhotoError?: () => void;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { quantity, pile, pineapple } = useMemo(() => {
    const estimate = withVolume(produce);
    const itemVolume = estimate.volumeMl;
    const quantity = volumeMl ? countForVolume(volumeMl, itemVolume) : null;
    const count = quantity ? quantity.count || quantity.raw : 0;
    const pineapple = produce.id === "pineapple";
    return {
      quantity,
      pineapple,
      pile: pineapple
        ? pineappleTray(count, estimate.dimensionsCm[1], itemVolume)
        : layoutPile(count, itemVolume, Math.max(...estimate.dimensionsCm)),
    };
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
      viewBox="0 0 400 350"
      role="img"
      aria-label={
        quantity ? `${label} piled in a ${kind}, by volume.` : `${label}.`
      }
    >
      <defs>
        {!pineapple &&
          quantity &&
          [0, 1, 2, 3].map((view) => (
            <g key={view} id={`fruit-${id}-${view}`}>
              <PhotoArt produce={produce} view={view} onError={onPhotoError} />
            </g>
          ))}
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
            floodOpacity=".18"
          />
        </filter>
      </defs>
      <g transform={containerTransform}>
        <PhotoContainer kind={kind} />
      </g>
      {pile.items.map((item, index) =>
        pineapple ? (
          <Pineapple
            key={index}
            item={item}
            shadow={`url(#shadow-${id})`}
            onError={onPhotoError}
          />
        ) : (
          <g
            key={index}
            transform={`translate(${item.x} ${item.y + containerPileOffset[kind] * pile.containerScale}) rotate(${item.angle}) scale(${item.size / 190}) translate(-95 -100)`}
            data-item-fraction={item.fraction}
            data-photo-view={item.view}
          >
            {item.fraction < 1 ? (
              <use
                href={`#fruit-${id}-${item.view}`}
                clipPath={`url(#fraction-${id})`}
                filter={
                  pile.items.length < 400 ? `url(#shadow-${id})` : undefined
                }
              />
            ) : (
              <use
                href={`#fruit-${id}-${item.view}`}
                filter={
                  pile.items.length < 400 ? `url(#shadow-${id})` : undefined
                }
              />
            )}
          </g>
        ),
      )}
      <g transform={containerTransform}>
        <PhotoContainer kind={kind} front />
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
            d={`M28 327v-5m0 2h${pile.pixelsPerCm * 5}m0 -2v5`}
            fill="none"
          />
          <text
            x={28 + pile.pixelsPerCm * 2.5}
            y="343"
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
