import type { MetadataRoute } from "next";
import { salon } from "../data/salon";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (salon.isPreview || !salon.url) {
    return [];
  }

  return [{ url: new URL("/", salon.url).href }];
}
