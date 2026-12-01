import { useId } from "react";
import atlases from "@/data/cartoon-atlases.json";
import type { ReceptacleKind } from "./Receptacle";

export const containerPileOffset = { bowl: -10, basket: 5, tray: 35 };
function ContainerImage({ kind }: { kind: ReceptacleKind }) {
  const { width, height } = atlases.containers;
  const column = { bowl: 0, basket: 1, tray: 2 }[kind];
  return (
    <svg
      x="0"
      y="-12"
      width="400"
      height="400"
      viewBox={`${(column * width) / 3} 0 ${width / 3} ${height}`}
      overflow="hidden"
    >
      <image
        href="/produce-cartoon/containers.png"
        width={width}
        height={height}
      />
    </svg>
  );
}
export function PhotoContainer({
  kind,
  front = false,
}: {
  kind: ReceptacleKind;
  front?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lip =
    kind === "bowl"
      ? "M20 146C20 190 103 223 200 223S378 190 378 146"
      : kind === "basket"
        ? "M12 165C12 224 103 259 200 259S388 224 388 165"
        : "M15 188C15 259 103 307 200 307S385 259 385 188";
  if (front)
    return (
      <g aria-hidden="true">
        <defs>
          <clipPath id={`lip-${id}`}>
            <path d={`${lip}L400 400H0V146Z`} />
          </clipPath>
        </defs>
        <g clipPath={`url(#lip-${id})`}>
          <ContainerImage kind={kind} />
        </g>
      </g>
    );
  return (
    <g aria-hidden="true">
      <defs>
        <filter id={`ground-${id}`}>
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <ellipse
        cx="200"
        cy="321"
        rx="145"
        ry="9"
        fill="#473522"
        opacity=".10"
        filter={`url(#ground-${id})`}
      />
      <ContainerImage kind={kind} />
    </g>
  );
}
