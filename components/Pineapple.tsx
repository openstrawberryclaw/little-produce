import { bundledPhoto } from "@/lib/photos";
import { layoutPile, type PileItem } from "@/lib/pile";

// Place tall fruit on its base. The crown extends above the measured fruit,
// and a cut portion always sits in front. Width, not leaf height, sets the ruler.
export function pineappleTray(
  count: number,
  widthCm: number,
  volumeMl: number,
) {
  // Current weeks reach 2.5. Keep the same artwork and exact count even
  // beyond this range if the weekly volume model changes.
  if (count >= 3) {
    const pile = layoutPile(count, volumeMl, widthCm * 2);
    const width = widthCm * pile.pixelsPerCm;
    return {
      ...pile,
      items: pile.items.map((item) => ({
        ...item,
        y: item.y + width,
        size: width,
        view: item.view % 2,
      })),
    };
  }
  const whole = Math.floor(count);
  const fraction = whole ? Math.round((count - whole) * 10) / 10 : count;
  const pixelsPerCm = 8.3;
  const width = widthCm * pixelsPerCm;
  const items: PileItem[] = [];
  function place(
    x: number,
    y: number,
    angle: number,
    view: number,
    part: number,
  ) {
    // Below a tenth, reduce all three axes of the small piece together.
    const size = width * Math.cbrt(Math.min(1, part * 10));
    items.push({ x, y, angle, view, fraction: part, size, depth: y });
  }
  if (whole === 1) place(fraction ? 151 : 200, 231, fraction ? -5 : 0, 0, 1);
  if (whole === 2) {
    place(144, 221, -4, 0, 1);
    place(257, 228, 5, 1, 1);
  }
  if (fraction) {
    const x = whole === 1 ? 246 : 200;
    const y = whole === 2 ? 262 : whole === 1 ? 250 : 227;
    place(x, y, whole === 1 ? 3 : -2, fraction <= 0.1 ? 3 : 2, fraction);
  }
  const containerScale = count <= 1 ? 0.72 : 0.95;
  return { items, whole, fraction, pixelsPerCm, containerScale };
}

// The four sprites have different bounding boxes. Coordinates are anchored
// at the center of the base, with one unit equal to the fruit's width.
const atlas = bundledPhoto("pineapple")!;
function Crop({
  cx,
  bottom,
  diameter,
  top,
}: {
  cx: number;
  bottom: number;
  diameter: number;
  top: number;
}) {
  const height = (bottom - top) / diameter;
  return (
    <svg
      x={-0.65}
      y={-height}
      width={1.3}
      height={height}
      viewBox={`${cx - 0.65 * diameter} ${top} ${1.3 * diameter} ${bottom - top}`}
      overflow="hidden"
    >
      <image href={atlas.src} width={atlas.width} height={atlas.height} />
    </svg>
  );
}

function Cut({ fraction }: { fraction: number }) {
  if (fraction <= 0.1)
    return <Crop cx={921} bottom={1126} diameter={435} top={885} />;
  if (fraction === 0.5)
    return <Crop cx={316} bottom={1180} diameter={430} top={784} />;
  // Keep the cut face at its natural aspect ratio. Move it up the rind
  // as the portion gets thicker, following the taper of the original fruit.
  const height = 0.99 * fraction;
  const taper = 1 - 1.15 * (fraction - 0.44) ** 2;
  return (
    <>
      <Crop
        cx={317}
        bottom={648}
        diameter={323}
        top={648 - (height + 0.17 * taper) * 323}
      />
      <g transform={`translate(0 ${-height}) scale(${taper})`}>
        <Crop cx={316} bottom={958} diameter={415} top={784} />
      </g>
    </>
  );
}

export function Pineapple({
  item,
  shadow,
  onError,
}: {
  item: PileItem;
  shadow: string;
  onError?: () => void;
}) {
  return (
    <g
      transform={`translate(${item.x} ${item.y}) rotate(${item.angle})`}
      data-item-fraction={item.fraction}
      data-photo-view={item.view}
      onError={onError}
    >
      <ellipse
        cx="0"
        cy={-item.size * 0.04}
        rx={item.size * 0.45}
        ry={item.size * 0.075}
        fill="#833c13"
        opacity=".21"
      />
      <g filter={shadow}>
        <g transform={`scale(${item.size})`}>
          {item.fraction < 1 ? (
            <Cut fraction={item.fraction} />
          ) : item.view === 0 ? (
            <Crop cx={317} bottom={650} diameter={323} top={2} />
          ) : (
            <Crop cx={929} bottom={650} diameter={326} top={2} />
          )}
        </g>
      </g>
    </g>
  );
}
