import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Rodrigo Scharp · Links";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const photo = await readFile(join(process.cwd(), "public/images/rodrigo-square.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "72px 88px",
          background:
            "radial-gradient(90% 90% at 90% 0%, #2a1dff 0%, #0b0838 45%, #000000 100%)",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div
            style={{
              display: "flex",
              marginTop: 40,
              fontSize: 96,
              fontWeight: 900,
              letterSpacing: -4,
              lineHeight: 0.95,
            }}
          >
            Rodrigo Scharp
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "#b9b9c4" }}>
            Portfólio · Muno · MyHub
          </div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              marginTop: 40,
              padding: "12px 26px",
              borderRadius: 999,
              background: "#f5f5f7",
              color: "#000000",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            links.rodrigoscharp.com
          </div>
        </div>

        <div
          style={{
            display: "flex",
            padding: 10,
            borderRadius: 999,
            background: "linear-gradient(135deg, #c3bbff, #4b32ff)",
          }}
        >
          <img
            src={src}
            alt=""
            width={340}
            height={340}
            style={{ borderRadius: 999, border: "8px solid #000000" }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
