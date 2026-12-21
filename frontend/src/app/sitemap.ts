import type { MetadataRoute } from "next";
import { languages } from "../data/languages";
import { salon } from "../data/salon";
import { alternateLanguageUrls } from "../lib/site-metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (salon.isPreview || !salon.url) {
    return [];
  }

  const languageUrls = alternateLanguageUrls(salon.url);
  return languages.map((language) => ({
    url: languageUrls[language],
    alternates: { languages: languageUrls },
  }));
}
