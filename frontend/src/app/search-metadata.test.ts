import { afterEach, describe, expect, it } from "vitest";
import { salon } from "../data/salon";
import { siteMetadata } from "../lib/site-metadata";
import robots from "./robots";
import sitemap from "./sitemap";

const initialSettings = { isPreview: salon.isPreview, url: salon.url };

afterEach(() => {
  Object.assign(salon, initialSettings);
});

describe("static search metadata", () => {
  it("excludes the preview from crawling and discovery even with a configured URL", () => {
    salon.isPreview = true;
    salon.url = "https://salon.example";

    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(sitemap()).toEqual([]);
    expect(siteMetadata("vi").alternates).toBeUndefined();
    expect(siteMetadata("vi").robots).toEqual({ index: false, follow: false });
  });

  it("keeps an unconfigured public origin out of search metadata", () => {
    salon.isPreview = false;
    salon.url = null;

    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(sitemap()).toEqual([]);
  });

  it("exposes both localized canonical pages and language alternates for the public site", () => {
    salon.isPreview = false;
    salon.url = "https://salon.example";

    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://salon.example/sitemap.xml",
    });
    const languages = {
      en: "https://salon.example/",
      vi: "https://salon.example/vi/",
      "x-default": "https://salon.example/",
    };
    expect(sitemap()).toEqual([
      { url: languages.en, alternates: { languages } },
      { url: languages.vi, alternates: { languages } },
    ]);
    expect(siteMetadata("en").alternates).toEqual({ canonical: languages.en, languages });
    expect(siteMetadata("vi").alternates).toEqual({ canonical: languages.vi, languages });
    expect(siteMetadata("vi").description).toBe(salon.description.vi);
  });
});
