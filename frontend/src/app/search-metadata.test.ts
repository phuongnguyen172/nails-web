import { afterEach, describe, expect, it } from "vitest";
import { salon } from "../data/salon";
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
  });

  it("keeps an unconfigured public origin out of search metadata", () => {
    salon.isPreview = false;
    salon.url = null;

    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(sitemap()).toEqual([]);
  });

  it("exposes the canonical homepage and sitemap for the configured public site", () => {
    salon.isPreview = false;
    salon.url = "https://salon.example";

    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://salon.example/sitemap.xml",
    });
    expect(sitemap()).toEqual([{ url: "https://salon.example/" }]);
  });
});
