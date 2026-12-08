import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} – ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          background: "#0f7b4f",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, color: "#f2a900", fontWeight: 700 }}>{siteConfig.name}</div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 800, marginTop: 20, lineHeight: 1.05 }}>
          {siteConfig.tagline}
        </div>
      </div>
    ),
    size,
  );
}