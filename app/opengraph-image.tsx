import {
  ogAlt,
  ogContentType,
  ogSize,
  renderOutwardOgCard,
} from "@/lib/og/outward-og-card";

export const alt = ogAlt;
export const size = ogSize;
export const contentType = ogContentType;

/** Brand Outward Set.dc.html section 2a: one OG card variant only. */
export default async function Image() {
  return renderOutwardOgCard();
}
