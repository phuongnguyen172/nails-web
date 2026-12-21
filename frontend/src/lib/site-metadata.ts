import type { Metadata } from "next";
import { copy, languagePaths, type Language } from "../data/languages";
import { salon } from "../data/salon";

export function alternateLanguageUrls(origin: string) {
  return {
    en: new URL(languagePaths.en, origin).href,
    vi: new URL(languagePaths.vi, origin).href,
    "x-default": new URL(languagePaths.en, origin).href,
  };
}

export function siteMetadata(language: Language): Metadata {
  const title = `${salon.name} | ${copy.metadataTitle[language]}`;
  const description = salon.description[language];
  const publicUrls = salon.url ? alternateLanguageUrls(salon.url) : undefined;
  const indexable = !salon.isPreview && Boolean(publicUrls);
  const socialImage = {
    url: salon.socialImage.src,
    alt: salon.socialImage.alt[language],
    width: salon.socialImage.width,
    height: salon.socialImage.height,
  };

  return {
    metadataBase: salon.url ? new URL(salon.url) : undefined,
    title,
    description,
    alternates:
      indexable && publicUrls
        ? { canonical: publicUrls[language], languages: publicUrls }
        : undefined,
    robots: { index: indexable, follow: indexable },
    openGraph: {
      type: "website",
      siteName: salon.name,
      title,
      description,
      url: publicUrls?.[language],
      images: salon.url ? [socialImage] : undefined,
    },
    twitter: {
      card: salon.url ? "summary_large_image" : "summary",
      title,
      description,
      images: salon.url ? [socialImage] : undefined,
    },
  };
}
