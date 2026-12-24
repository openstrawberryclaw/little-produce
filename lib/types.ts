import type { Axes, Shape } from "@/data/produce-profiles";
export type ArtKind =
  | "berry"
  | "apple"
  | "pear"
  | "carrot"
  | "round"
  | "banana"
  | "leaf"
  | "potato";
export type Produce = {
  id: string;
  name: string;
  plural: string;
  aliases: string[];
  grams: number | null;
  volumeMl?: number;
  dimensionsCm?: [number, number, number];
  shape?: Shape;
  sizeClues?: {
    observedCm?: Axes | null;
    marketMm?: [Axes, Axes];
    displacementMl?: number;
    anchor?: string;
    ratio?: number;
  };
  texture?: "smooth" | "spotted" | "bumpy" | "striped" | "ridged";
  portion: string;
  sourceUrl: string | null;
  sourceLabel: string;
  emoji: string;
  color: string;
  kind: ArtKind;
  imageUrl?: string;
  artVersion?: number;
  artVariants?: number;
  artStatus?: "ready" | "pending" | "failed" | "missing";
  custom?: boolean;
};
export type ResolveResult =
  | { status: "ready"; produce: Produce }
  | { status: "clarify"; message: string; options: string[] }
  | { status: "error"; message: string };
