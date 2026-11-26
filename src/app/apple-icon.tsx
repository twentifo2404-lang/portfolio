import { ImageResponse } from "next/og";

// Static export: render this image once at build time.
export const dynamic = "force-static";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the AimanOS diamond on a dark tile (iOS adds the rounded corners). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #1d1b3a 0%, #0b0a1a 100%)",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 32 32">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff3b0" />
              <stop offset=".5" stopColor="#f6b93b" />
              <stop offset="1" stopColor="#c27c0e" />
            </linearGradient>
          </defs>
          <path d="M16 1 31 16 16 31 1 16z" fill="url(#g)" />
          <path d="M16 8 23 23h-3.4l-1.4-3.2h-4.4L12.4 23H9zm0 6.2-1.4 3.4h2.8z" fill="#5a3500" fillOpacity={0.85} />
        </svg>
      </div>
    ),
    size,
  );
}
