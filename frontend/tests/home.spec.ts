import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { salon } from "../src/data/salon";

test("links reach the service menu, gallery, and visit information", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Explore services" }).click();
  await expect(page).toHaveURL(/#services$/);
  await expect(page.getByRole("heading", { name: "Services & pricing" })).toBeVisible();
  await expect(page.getByText("Price pending")).toHaveCount(salon.services.length);

  await page.getByRole("link", { name: "View gallery" }).click();
  await expect(page).toHaveURL(/#gallery$/);
  await expect(page.getByText("Generated sample images", { exact: false })).toBeVisible();

  for (const { alt, width } of salon.gallery) {
    const image = page.getByRole("img", { name: alt });
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("naturalWidth", width);
  }

  await page.getByRole("navigation").getByRole("link", { name: "Visit" }).click();
  await expect(page).toHaveURL(/#visit$/);
  const visit = page.getByRole("region", { name: "Plan your visit" });
  await expect(visit.getByText("Address pending.", { exact: true })).toBeVisible();
  await expect(visit.getByText("Map link pending.")).toBeVisible();
  await expect(visit.getByText("Opening hours pending.")).toBeVisible();
  await expect(visit.getByText("Phone number pending.")).toBeVisible();
  await expect(visit.getByText("Email address pending.")).toBeVisible();
  await expect(visit.getByRole("link")).toHaveCount(0);

  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page).toHaveURL(/#top$/);
});

test("supports keyboard navigation and passes automated accessibility checks", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Explore services" })).toBeFocused();

  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("fits narrow phones, tablets, and desktop without a horizontal scroll bar", async ({
  page,
}) => {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
  }
});

test("serves static pages, search metadata, and the social image", async ({ request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toContain("<title>The Nail Studio");
  expect(html).toContain('name="robots" content="noindex, nofollow"');
  expect(html).toContain('property="og:title"');
  expect(html).toContain('name="twitter:card"');
  expect(html).toContain("Plan your visit");

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain("Disallow: /");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain("<urlset");
  expect(await sitemap.text()).not.toContain("<loc>");

  const image = await request.get(salon.socialImage.src);
  expect(image.ok()).toBeTruthy();
  expect(image.headers()["content-type"]).toContain("image/webp");

  const missingPage = await request.get("/missing-page");
  expect(missingPage.status()).toBe(404);
});
