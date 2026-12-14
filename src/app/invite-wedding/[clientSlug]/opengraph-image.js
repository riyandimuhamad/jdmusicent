import { ImageResponse } from "next/og";
import themesData from "@/data/themes.json";
import { getThemeDesign } from "@/data/theme-designs";
import { buildInvitation } from "@/components/invitations/invitation-data";
import { publicInvitation } from "@/server/clients";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";
export const alt = "Undangan Pernikahan Digital";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ClientOpenGraphImage({ params }) {
  const { clientSlug } = await params;
  const client =
    typeof clientSlug === "string" && clientSlug.length <= 80 ? await db().getClient(clientSlug) : null;

  if (!client || client.status !== "Aktif") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#F6F3EC",
            color: "#141821",
            padding: 64,
          }}
        >
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 6, color: "#8F6F2E" }}>
            JD MUSIC ENTERTAINMENT
          </div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 52, fontWeight: 600 }}>
            Undangan Pernikahan Digital
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const safe = publicInvitation(client);
  const inv = buildInvitation(safe, client.religion || "islam");
  const theme = themesData.find((t) => t.id === client.themeId) || themesData[0];
  const design = getThemeDesign(theme.id);
  const p = design.palette;
  const venue = inv.resepsi?.venue || inv.akad?.venue || "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 36,
          background: p.bg,
          color: p.ink,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            background: p.surface,
            border: `3px solid ${p.accent}`,
            borderRadius: 24,
            padding: "48px 64px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 7,
              textTransform: "uppercase",
              color: p.accent,
            }}
          >
            UNDANGAN PERNIKAHAN
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 74,
                fontWeight: 700,
                lineHeight: 1.1,
                color: p.ink,
              }}
            >
              {`${inv.groomNick} & ${inv.brideNick}`}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 26,
                color: p.ink,
                opacity: 0.82,
              }}
            >
              {`${inv.groom} & ${inv.bride}`}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              borderTop: `1px solid ${p.accent}`,
              paddingTop: 22,
              width: "80%",
            }}
          >
            <div style={{ display: "flex", fontSize: 26, fontWeight: 600, color: p.accent }}>
              {inv.dateLabel}
            </div>
            {venue ? (
              <div style={{ display: "flex", fontSize: 21, color: p.ink, opacity: 0.78 }}>
                {venue}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
