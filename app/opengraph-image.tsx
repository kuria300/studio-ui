import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#f3f3f3",
          color: "#141414",
        }}
      >
        <Glyph />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02 }}>
            {`${SITE_TAGLINE}.`}
          </div>
          <div style={{ marginTop: 24, fontSize: 32, color: "#737373" }}>
            Heavy cotton, quiet soles, cut to last. Prices in KSh.
          </div>
        </div>
      </div>
    ),
    size,
  );
}

export function Glyph() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <svg width="56" height="56" viewBox="0 0 24 24">
        <path d="M5 20 9.5 4H12L7.5 20Z" fill="#141414" />
        <path d="M10.5 20 15 4h2.5L13 20Z" fill="#141414" opacity=".55" />
        <path d="M16 20 20.5 4H23l-4.5 16Z" fill="#141414" opacity=".25" />
      </svg>
      <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 2 }}>STUDIO</div>
    </div>
  );
}
