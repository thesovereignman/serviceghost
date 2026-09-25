import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OFFER } from "@/lib/commerce/offer";

/**
 * Outward Set.dc.html — OG card (2a)
 * 1200 × 630 · wool paper · display mark · Free madder chip · one variant only
 */
export const ogSize = { width: 1200, height: 630 } as const;

export const ogAlt = `Where are your jobs leaking? Free ${OFFER.scorecard.publicName} — serviceghost.ai`;

export const ogContentType = "image/png";

const PAPER = "#F5F0E3";
const INK = "#1A162E";
const MUTED = "#54505F";
const MADDER = "#9A2929";

async function loadFonts() {
  const fontsDir = join(process.cwd(), "brand/exports/fonts");
  const [serif, sans, mono] = await Promise.all([
    readFile(join(fontsDir, "instrument-serif-400.ttf")),
    readFile(join(fontsDir, "instrument-sans-400.ttf")),
    readFile(join(fontsDir, "ibm-plex-mono-500.ttf")),
  ]);
  return [
    { name: "Instrument Serif", data: serif, style: "normal" as const, weight: 400 as const },
    { name: "Instrument Sans", data: sans, style: "normal" as const, weight: 400 as const },
    { name: "IBM Plex Mono", data: mono, style: "normal" as const, weight: 500 as const },
  ];
}

async function logoDataUri() {
  const svg = await readFile(
    join(process.cwd(), "public/brand/ghost-display.svg"),
    "utf8"
  );
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export async function renderOutwardOgCard() {
  const [fonts, logoSrc] = await Promise.all([loadFonts(), logoDataUri()]);

  // Thick ink frame (not a 1–3px edge border). Facebook / LinkedIn often crop
  // the outer pixels of OG images — an inset panel keeps the frame reading solid.
  const FRAME = 14;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: INK,
          padding: FRAME,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: PAPER,
            padding: "52px 56px",
            position: "relative",
            boxSizing: "border-box",
          }}
        >
          {/* Wool grain — ink / 0.16 dots @ 3px, film 0.35 */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.35,
              backgroundImage:
                "radial-gradient(rgba(26, 22, 46, 0.16) 0.5px, transparent 0.5px)",
              backgroundSize: "3px 3px",
              display: "flex",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              position: "relative",
            }}
          >
            <img
              src={logoSrc}
              alt=""
              width={82}
              height={82}
              style={{ width: 82, height: 82 }}
            />
            <div
              style={{
                display: "flex",
                fontFamily: "IBM Plex Mono",
                fontSize: 24,
                fontWeight: 500,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                backgroundColor: MADDER,
                color: PAPER,
                padding: "12px 20px",
              }}
            >
              Free
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "relative",
            }}
          >
            <div
              style={{
                fontFamily: "Instrument Serif",
                fontSize: 92,
                lineHeight: 0.99,
                letterSpacing: "-0.025em",
                color: INK,
                marginBottom: 22,
                maxWidth: 960,
              }}
            >
              Where are your jobs leaking?
            </div>
            <div
              style={{
                fontFamily: "Instrument Sans",
                fontSize: 38,
                fontWeight: 500,
                lineHeight: 1.28,
                color: INK,
                maxWidth: 840,
              }}
            >
              A free assessment of your online presence, back within a day.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              borderTop: `4px solid ${INK}`,
              paddingTop: 24,
              position: "relative",
              gap: 32,
            }}
          >
            <div
              style={{
                fontFamily: "IBM Plex Mono",
                fontSize: 30,
                fontWeight: 500,
                letterSpacing: "0.02em",
                color: MUTED,
              }}
            >
              {OFFER.scorecard.publicName}
            </div>
            <div
              style={{
                fontFamily: "IBM Plex Mono",
                fontSize: 30,
                fontWeight: 500,
                letterSpacing: "0.02em",
                color: INK,
              }}
            >
              serviceghost.ai
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts,
    }
  );
}
