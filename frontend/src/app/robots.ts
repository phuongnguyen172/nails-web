import type { MetadataRoute } from "next";
import { salon } from "../data/salon";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (salon.isPreview || !salon.url) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", salon.url).href,
  };
}
