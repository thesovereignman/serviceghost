import {
  ogAlt,
  ogContentType,
  ogSize,
  renderOutwardOgCard,
} from "@/lib/og/outward-og-card";

export const alt = ogAlt;
export const size = ogSize;
export const contentType = ogContentType;

/** Same card as opengraph-image — Outward Set one-variant lock. */
export default async function Image() {
  return renderOutwardOgCard();
}
