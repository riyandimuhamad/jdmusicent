import { ImageResponse } from "next/og";

export const alt = "JD Music Entertainment — Live Band & Undangan Digital Pernikahan";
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
          justifyContent: "space-between",
          background: "#0B1628",
          color: "#F6F3EC",
          padding: "64px 76px",
          border: "14px solid #162642",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#C9A35B",
            }}
          >
            JD MUSIC ENTERTAINMENT
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              color: "#94A3B8",
            }}
          >
            Bandung · Jawa Barat · Jabodetabek
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.12,
              color: "#FFFFFF",
              maxWidth: 960,
            }}
          >
            Live Band Pernikahan & Undangan Digital Berbudaya.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              lineHeight: 1.45,
              color: "#CBD5E1",
              maxWidth: 880,
            }}
          >
            Acoustic, Full Band, hingga Concert Band lengkap dengan sound system—serta 115 tema undangan digital Nusantara & internasional.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(201, 163, 91, 0.35)",
            paddingTop: 24,
            fontSize: 20,
            color: "#C9A35B",
          }}
        >
          <div style={{ display: "flex" }}>Live Music · Sound System · 115 Tema Undangan</div>
          <div style={{ display: "flex", color: "#F6F3EC" }}>jdmusicent.com</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
