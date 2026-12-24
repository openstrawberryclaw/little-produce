import { useId, useMemo, useState } from "react";
import { countForVolume } from "@/lib/pregnancy";
import { layoutPile } from "@/lib/pile";
import { withVolume } from "@/lib/volume";
import type { Produce } from "@/lib/types";
import { DensePile } from "./DensePile";
import { section, CutFace } from "./CutPiece";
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
  const [failed, setFailed] = useState(false);
  const { quantity, pile, pineapple } = useMemo(() => {
    const estimate = withVolume(produce);
    const itemVolume = estimate.volumeMl;
    const quantity = volumeMl ? countForVolume(volumeMl, itemVolume) : null;
    const count = quantity ? quantity.count || quantity.raw : 0;
    const pineapple = produce.id === "pineapple" && !failed;
    return {
      quantity,
      pineapple,
      pile: pineapple
        ? pineappleTray(count, estimate.dimensionsCm[1], itemVolume)
        : layoutPile(count, itemVolume, Math.max(...estimate.dimensionsCm)),
    };
  }, [produce, volumeMl, failed]);
  const dense = pile.items.length >= 350;
  const tray = pile.items.length > 0 && pile.items.length <= 6;
  const cut = section(produce, pile.fraction);
  const kind = tray ? "tray" : receptacleFor(produce);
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
        {!dense &&
          !pineapple &&
          quantity &&
          [0, 1, 2, 3].map((view) => (
            <g key={view} id={`fruit-${id}-${view}`}>
              <PhotoArt produce={produce} view={view} />
            </g>
          ))}
        <clipPath id={`fraction-${id}`}>
          <rect x="0" y={cut.y} width="190" height={190 - cut.y} />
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
      {dense ? (
        <DensePile
          items={pile.items}
          produce={produce}
          offset={containerPileOffset[kind] * pile.containerScale}
        />
      ) : (
        pile.items.map((item, index) => {
          if (pineapple)
            return (
              <Pineapple
                key={index}
                item={item}
                shadow={`url(#shadow-${id})`}
                onError={() => {
                  setFailed(true);
                  onPhotoError?.();
                }}
              />
            );
          const partial = item.fraction < 1;
          const scale =
            (item.size / 190) * Math.cbrt(Math.min(1, item.fraction * 10));
          const bottom = partial ? cut.base : 156.75;
          const y = tray
            ? item.y
            : partial
              ? { bowl: 210, basket: 237, tray: 255 }[kind]
              : item.y + containerPileOffset[kind] * pile.containerScale;
          const base = tray || partial;
          const flip = !partial && (index % 4 === 1 || index % 4 === 2);
          return (
            <g
              key={index}
              data-item-fraction={item.fraction}
              data-photo-view={item.view}
              transform={`translate(${item.x} ${y}) rotate(${item.angle}) scale(${flip ? -scale : scale} ${scale}) translate(${partial ? -cut.x : -95} ${base ? -bottom : -95})`}
            >
              {base && (
                <ellipse
                  cx={partial ? cut.x : 95}
                  cy={bottom - 3}
                  rx={partial ? cut.rx * 0.7 : 41}
                  ry="6"
                  fill="#664022"
                  opacity=".16"
                />
              )}
              <g filter={`url(#shadow-${id})`}>
                <use
                  href={`#fruit-${id}-${item.view}`}
                  clipPath={partial ? `url(#fraction-${id})` : undefined}
                />
                {partial && <CutFace produce={produce} {...cut} />}
              </g>
            </g>
          );
        })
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
