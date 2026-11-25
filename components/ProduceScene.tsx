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
  if (!grams || !produce.grams)
    return (
      <div className="scene single-scene" aria-hidden="true">
        <ProduceArt produce={produce} />
      </div>
    );
  const quantity = countForWeight(grams, produce.grams);
  const scene = sceneForCount(quantity.count);
  const tiles = [
    ...Array(scene.whole).fill(1),
    ...(scene.fraction ? [scene.fraction] : []),
  ] as number[];
  if (!tiles.length) tiles.push(0.04);
  return (
    <div className="scene-wrap">
      <div
        className={`scene ${tiles.length <= 4 ? "few" : tiles.length > 18 ? "many" : ""}`}
        role="img"
        aria-label={`An illustration representing ${quantity.label.toLowerCase()} ${quantity.count === 1 ? produce.name : produce.plural} by weight. ${scene.unit > 1 ? `Each full picture represents ${scene.unit} items.` : "A partial picture represents a fraction of one item."}`}
      >
        {tiles.map((fraction, i) => (
          <div
            className="produce-tile"
            key={i}
            aria-hidden="true"
            style={{ transform: `rotate(${[-9, 6, -4, 10, 0][i % 5]}deg)` }}
          >
            {fraction < 1 ? (
              <div className="fraction-tile">
                <div className="ghost">
                  <ProduceArt produce={produce} />
                </div>
                <div
                  className="filled"
                  style={{ clipPath: `inset(${(1 - fraction) * 100}% 0 0 0)` }}
                >
                  <ProduceArt produce={produce} />
                </div>
              </div>
            ) : (
              <ProduceArt produce={produce} />
            )}
            <span className="image-fallback">{produce.emoji}</span>
            {scene.unit > 1 && (
              <span className="group-label">
                × {Math.round(fraction * scene.unit)}
              </span>
            )}
          </div>
        ))}
      </div>
      <p className="scene-legend">
        {quantity.count === 0
          ? "A tiny fraction of one"
          : scene.unit > 1
            ? `Each full illustration represents ${scene.unit} ${produce.plural}`
            : "One illustration = one item · a partial fill = a fraction"}
      </p>
    </div>
  );
}
