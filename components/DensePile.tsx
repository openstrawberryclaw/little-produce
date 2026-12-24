import { useEffect, useRef } from "react";
import { bundledPhoto } from "@/lib/photos";
import type { Produce } from "@/lib/types";
import type { PileItem } from "@/lib/pile";
import { ProduceArt } from "./ProduceArt";

export function DensePile({
  produce,
  items,
  offset,
}: {
  produce: Produce;
  items: PileItem[];
  offset: number;
}) {
  const image = useRef<SVGImageElement>(null);
  const local = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const target = image.current;
    if (!target || !local.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 700;
    const context = canvas.getContext("2d");
    if (!context) return;
    const atlas = bundledPhoto(produce.id);
    let active = true;
    const fallback =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(local.current));
    function paint(src: HTMLImageElement, bundled: boolean) {
      if (!active || !context || !target) return;
      // Resample the sprite once per view instead of once per berry.
      const frames = bundled ? atlas!.frames : [[0, 0, 190, 190]];
      const sprites = frames.map(([x, y, w, h]) => {
        const tile = document.createElement("canvas");
        const scale =
          Math.min(180, Math.max(32, Math.ceil(items[0].size * 2.5))) /
          Math.max(w, h);
        tile.width = Math.round(w * scale);
        tile.height = Math.round(h * scale);
        tile
          .getContext("2d")!
          .drawImage(src, x, y, w, h, 0, 0, tile.width, tile.height);
        return tile;
      });
      for (const item of items) {
        const sprite = sprites[item.view % sprites.length];
        const angle = (item.angle * Math.PI) / 180;
        const k =
          (item.size * (bundled ? 0.65 : 1) * 2) /
          Math.max(sprite.width, sprite.height);
        const x = k * Math.cos(angle),
          y = k * Math.sin(angle);
        context.setTransform(x, y, -y, x, item.x * 2, (item.y + offset) * 2);
        context.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      }
      target.setAttribute("href", canvas.toDataURL("image/png"));
    }
    const src = new Image();
    let bundled = !!atlas;
    src.onload = () => paint(src, bundled);
    src.onerror = () => {
      if (bundled && active) {
        bundled = false;
        src.src = fallback;
      }
    };
    src.src = atlas?.src ?? fallback;
    return () => {
      active = false;
      src.onload = null;
      src.onerror = null;
    };
  }, [produce, items, offset]);
  return (
    <>
      <defs>
        <svg ref={local} width="190" height="190" viewBox="0 0 190 190">
          <ProduceArt produce={produce} />
        </svg>
      </defs>
      <image
        ref={image}
        width="400"
        height="350"
        data-drawn-items={items.length}
      />
    </>
  );
}
