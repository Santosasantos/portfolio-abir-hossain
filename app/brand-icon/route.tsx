import { ImageResponse } from "next/og";
import { getBrand } from "@/lib/content";

// Draws the browser-tab icon in the same shape as the navbar badge: a rounded square
// with the uploaded logo centred inside, or the owner's initials when no logo is set.
const SIZES = [32, 180, 192] as const;
const ONE_YEAR = 60 * 60 * 24 * 365;

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "•";

/** Loads the logo as a data URI so a missing or blocked image falls back to initials instead of a broken icon. */
async function loadLogo(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) return null;
    const type = res.headers.get("content-type")?.split(";")[0] ?? "image/png";
    if (!type.startsWith("image/")) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const asked = Number(new URL(req.url).searchParams.get("size"));
  const size = SIZES.find((s) => s === asked) ?? 32;
  const { logo, name } = await getBrand();
  const src = logo ? await loadLogo(logo) : null;

  const radius = Math.round(size * 0.22);

  const tile = src ? (
    // Full-bleed: the logo fills the rounded tile edge to edge, like an app icon.
    <div style={{ width: "100%", height: "100%", display: "flex", borderRadius: radius, overflow: "hidden", background: "#FFFFFF" }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={src} width={size} height={size} style={{ objectFit: "cover", borderRadius: radius }} />
    </div>
  ) : (
    <div
      style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        background: "#1C1B18", borderRadius: radius, color: "#FAF9F5",
        fontSize: Math.round(size * 0.42), fontWeight: 600, letterSpacing: "0.02em",
      }}
    >
      <div style={{ display: "flex", lineHeight: 1 }}>{initials(name)}</div>
      <div style={{ width: size * 0.38, height: Math.max(2, Math.round(size * 0.05)), marginTop: size * 0.08, background: "#D67757", borderRadius: size }} />
    </div>
  );

  return new ImageResponse(tile, {
    width: size,
    height: size,
    // The URL carries a version (`v`) that changes with the logo, so a long cache is safe.
    headers: { "Cache-Control": `public, max-age=${ONE_YEAR}, immutable` },
  });
}
