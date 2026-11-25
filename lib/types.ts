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
  portion: string;
  sourceUrl: string | null;
  sourceLabel: string;
  emoji: string;
  color: string;
  kind: ArtKind;
  imageUrl?: string;
  artStatus?: "ready" | "pending" | "failed" | "missing";
  custom?: boolean;
};
export type ResolveResult =
  | { status: "ready" | "needs_weight"; produce: Produce }
  | { status: "clarify"; message: string; options: string[] }
  | { status: "error"; message: string };
