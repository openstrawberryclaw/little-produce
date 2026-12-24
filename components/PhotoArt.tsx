import { useEffect, useState } from "react";
import type { Produce } from "@/lib/types";
import { bundledPhoto, hasPhotos, photoUrl } from "@/lib/photos";
import { photoCutout } from "@/lib/photo-cutout";
import { ProduceArt } from "./ProduceArt";

export function PhotoArt({
  produce,
  view,
}: {
  produce: Produce;
  view: number;
}) {
  const atlas = bundledPhoto(produce.id);
  const [failed, setFailed] = useState(false);
  const [cached, setCached] = useState<string>();
  const legacy =
    !atlas && hasPhotos(produce)
      ? photoUrl(produce.id) + "&view=" + view
      : undefined;
  useEffect(() => {
    let active = true;
    if (legacy)
      void photoCutout(legacy)
        .then((url) => {
          if (active) setCached(url);
        })
        .catch(() => {
          /* local illustration already visible */
        });
    return () => {
      active = false;
    };
  }, [legacy]);
  if (atlas?.frames.length && !failed) {
    const [x, y, w, h] = atlas.frames[view % atlas.frames.length];
    const k = 123.5 / Math.max(w, h);
    return (
      <svg
        x={95 - (w * k) / 2}
        y={95 - (h * k) / 2}
        width={w * k}
        height={h * k}
        viewBox={`${x} ${y} ${w} ${h}`}
        overflow="hidden"
      >
        <image
          href={atlas.src}
          width={atlas.width}
          height={atlas.height}
          onError={() => setFailed(true)}
        />
      </svg>
    );
  }
  if (cached && !failed)
    return (
      <image
        href={cached}
        width="190"
        height="190"
        onError={() => setFailed(true)}
      />
    );
  return <ProduceArt produce={produce} view={view} />;
}
