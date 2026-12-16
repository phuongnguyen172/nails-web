import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "./globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { salon } from "../data/salon";

const title = `${salon.name} | Manicures, Pedicures & Nail Art`;
const socialImage = {
  url: salon.socialImage.src,
  alt: salon.socialImage.alt,
  width: salon.socialImage.width,
  height: salon.socialImage.height,
};

export const metadata: Metadata = {
  metadataBase: salon.url ? new URL(salon.url) : undefined,
  title,
  description: salon.description,
  alternates: !salon.isPreview && salon.url ? { canonical: salon.url } : undefined,
  robots: {
    index: !salon.isPreview && Boolean(salon.url),
    follow: !salon.isPreview && Boolean(salon.url),
  },
  openGraph: {
    type: "website",
    siteName: salon.name,
    title,
    description: salon.description,
    url: salon.url ?? undefined,
    images: salon.url ? [socialImage] : undefined,
  },
  twitter: {
    card: salon.url ? "summary_large_image" : "summary",
    title,
    description: salon.description,
    images: salon.url ? [socialImage] : undefined,
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang={salon.language}>
      <body>{children}</body>
    </html>
  );
}
