import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getBrand } from "@/lib/content";
import "./site.css";
import "./admin.css";

// The tab icon is the navbar logo, drawn as a rounded tile by /brand-icon (initials when no logo is uploaded).
// `v` changes whenever the logo or name does, so browsers fetch the new icon instead of a cached one.
export async function generateMetadata(): Promise<Metadata> {
  const { logo, name } = await getBrand();
  const v = hash(`${logo ?? ""}|${name}`);
  return {
    icons: {
      icon: [
        { url: `/brand-icon?size=32&v=${v}`, sizes: "32x32", type: "image/png" },
        { url: `/brand-icon?size=192&v=${v}`, sizes: "192x192", type: "image/png" },
      ],
      shortcut: `/brand-icon?size=32&v=${v}`,
      apple: { url: `/brand-icon?size=180&v=${v}`, sizes: "180x180", type: "image/png" },
    },
  };
}

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
