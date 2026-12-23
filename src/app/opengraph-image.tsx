import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { profile } from "@/content/portfolio";
import { siteUrl } from "@/lib/site";

// Static export: render this image once at build time.
export const dynamic = "force-static";

export const alt = `${profile.name}: portfolio, built as a desktop`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = (name: string) => readFile(join(process.cwd(), "src/assets", name));

export default async function Image() {
  const [wallpaper, photo] = await Promise.all([asset("og-wallpaper.jpg"), asset("og-photo.jpg")]);
  const src = (buf: Buffer) => `data:image/jpeg;base64,${buf.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#05060f" }}>
        {/* Wallpaper pushed right so the cat sits beside the text. */}
        <img
          src={src(wallpaper)}
          alt=""
          width={1120}
          height={630}
          style={{ position: "absolute", right: -260, top: 0, objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            top: 0, left: 0, width: 1200, height: 630,
            display: "flex",
            background: "linear-gradient(90deg, #05060f 0%, #05060f 30%, rgba(5,6,15,0.85) 46%, rgba(5,6,15,0.05) 82%)",
          }}
        />

        {/* Fake macOS menu bar, so it reads as a desktop at a glance. */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 40,
            display: "flex",
            alignItems: "center",
            padding: "0 28px",
            gap: 26,
            fontSize: 20,
            color: "rgba(255,255,255,0.85)",
            background: "rgba(255,255,255,0.08)",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 32 32">
            <path d="M16 1 31 16 16 31 1 16z" fill="#f6b93b" />
          </svg>
          <span>AimanOS</span>
          <span style={{ color: "rgba(255,255,255,0.6)" }}>Projects</span>
          <span style={{ color: "rgba(255,255,255,0.6)" }}>About</span>
          <span style={{ color: "rgba(255,255,255,0.6)" }}>Contact</span>
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", padding: "110px 72px 0", width: 760 }}>
          <img
            src={src(photo)}
            alt=""
            width={150}
            height={150}
            style={{ borderRadius: 999, border: "4px solid rgba(255,255,255,0.9)" }}
          />
          <div style={{ marginTop: 34, fontSize: 70, lineHeight: 1.05, color: "white", letterSpacing: -2 }}>
            {profile.name}
          </div>
          <div style={{ marginTop: 18, fontSize: 30, color: "#f6b93b" }}>{profile.role}</div>
          <div
            style={{
              marginTop: 40,
              display: "flex",
              alignSelf: "flex-start",
              padding: "10px 22px",
              borderRadius: 999,
              fontSize: 24,
              color: "rgba(255,255,255,0.9)",
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.25)",
            }}
          >
            {new URL(siteUrl).host}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
