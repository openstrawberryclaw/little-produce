import { useEffect, useState } from "react";
import type { Produce } from "@/lib/types";
import { bundledPhoto, hasPhotos, photoUrl } from "@/lib/photos";
import { photoCutout } from "@/lib/photo-cutout";

function RuntimePhoto({ src, onError }: { src: string; onError?: () => void }) {
  const [cutout, setCutout] = useState<string>();
  useEffect(() => {
    let active = true;
    async function load() {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const value = await photoCutout(src);
          if (active) setCutout(value);
          return;
        } catch {
          if (!active) return;
          if (attempt === 2) {
            onError?.();
            return;
          }
          await new Promise((resolve) =>
            setTimeout(resolve, 1000 * (attempt + 1)),
          );
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [src, onError]);
  return cutout ? <image href={cutout} width="190" height="190" /> : null;
}
export function PhotoArt({
  produce,
  view,
  onError,
}: {
  produce: Produce;
  view: number;
  onError?: () => void;
}) {
  const atlas = bundledPhoto(produce.id);
  if (atlas) {
    const w = atlas.width / 4,
      h = atlas.height / 3;
    return (
      <svg
        x="0"
        y="0"
        width="190"
        height="190"
        viewBox={`${view * w} ${atlas.row * h} ${w} ${h}`}
        overflow="hidden"
      >
        <image
          href={atlas.src}
          width={atlas.width}
          height={atlas.height}
          onError={onError}
        />
      </svg>
    );
  }
  return hasPhotos(produce) ? (
    <RuntimePhoto
      key={`${produce.id}-${view}`}
      src={`${photoUrl(produce.id)}&view=${view}`}
      onError={onError}
    />
  ) : null;
}
