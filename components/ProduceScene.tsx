import { useId } from "react";
import { countForWeight, sceneForCount } from "@/lib/pregnancy";
import type { Produce } from "@/lib/types";
import { ProduceArt } from "./ProduceArt";

export function ProduceScene({
  produce,
  grams,
}: {
  produce: Produce;
  grams: number | null;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!grams || !produce.grams)
    return (
      <div className="single-scene" aria-hidden="true">
        <ProduceArt produce={produce} />
      </div>
    );
  const quantity = countForWeight(grams, produce.grams);
  const scene = sceneForCount(quantity.count || quantity.raw);
  const cell = 64;
  const x = scene.lastRowItems * cell;
  const y = scene.fullRows * cell;
  const label = `${quantity.label.toLowerCase()} ${quantity.count === 1 ? produce.name : produce.plural}`;
  return (
    <>
      <div
        key={`${produce.id}-${grams}-${produce.grams}`}
        className="scene-window"
        tabIndex={scene.rows > 16 ? 0 : undefined}
        role={scene.rows > 16 ? "region" : undefined}
        aria-label={
          scene.rows > 16
            ? `All ${label}. Scroll to see every item.`
            : undefined
        }
      >
        <svg
          className="quantity-scene"
          viewBox={`0 0 ${scene.columns * cell} ${scene.rows * cell}`}
          role="img"
          aria-label={`${label} by weight. Each picture is one ${produce.name}${scene.fraction ? ", with a partial picture for the remaining fraction" : ""}.`}
        >
          <defs>
            <pattern
              id={`items-${id}`}
              patternUnits="userSpaceOnUse"
              width={cell}
              height={cell}
              viewBox="0 0 190 190"
            >
              <ProduceArt produce={produce} inSvg />
            </pattern>
            <clipPath id={`fraction-${id}`}>
              <rect
                x={x}
                y={y + (1 - scene.fraction) * cell}
                width={cell}
                height={scene.fraction * cell}
              />
            </clipPath>
          </defs>
          {scene.fullRows > 0 && (
            <rect
              data-testid="full-rows"
              x="0"
              y="0"
              width={scene.columns * cell}
              height={scene.fullRows * cell}
              fill={`url(#items-${id})`}
            />
          )}
          {scene.lastRowItems > 0 && (
            <rect
              data-testid="last-row"
              x="0"
              y={y}
              width={scene.lastRowItems * cell}
              height={cell}
              fill={`url(#items-${id})`}
            />
          )}
          {scene.fraction > 0 && (
            <>
              <rect
                x={x}
                y={y}
                width={cell}
                height={cell}
                fill={`url(#items-${id})`}
                opacity=".12"
              />
              <rect
                x={x}
                y={y}
                width={cell}
                height={cell}
                fill={`url(#items-${id})`}
                clipPath={`url(#fraction-${id})`}
              />
            </>
          )}
        </svg>
      </div>
      {scene.rows > 16 && (
        <p className="scroll-hint">Scroll to see all {label}.</p>
      )}
    </>
  );
}
