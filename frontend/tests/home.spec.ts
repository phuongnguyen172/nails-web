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
    const image = page.getByRole("img", { name: alt.en });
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

test("switches to Vietnamese, translates the page, and returns to English", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Tiếng Việt" }).click();
  await expect(page).toHaveURL(/\/vi\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.getByRole("link", { name: "Tiếng Việt" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("heading", { name: /Đôi\s+chút\s+sắc\s+màu/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dịch vụ & bảng giá" })).toBeVisible();
  await expect(page.getByText("Giá chờ cập nhật")).toHaveCount(salon.services.length);
  await expect(page.getByRole("heading", { name: "Cảm hứng nail" })).toBeVisible();
  await expect(page.getByRole("img", { name: salon.heroImage.alt.vi })).toBeVisible();
  await page.getByRole("link", { name: "Liên hệ", exact: true }).click();
  await expect(page).toHaveURL(/\/vi\/#visit$/);
  const visit = page.getByRole("region", { name: "Lên kế hoạch ghé tiệm" });
  await expect(visit.getByText("Số điện thoại đang chờ cập nhật.")).toBeVisible();
  await expect(visit.getByRole("link")).toHaveCount(0);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);

  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("fits narrow phones, tablets, and desktop without a horizontal scroll bar", async ({
  page,
}) => {
  for (const width of [320, 768, 1211, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/vi/"]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);

      if (path === "/vi/") {
        const headlineLayout = await page.locator("#hero-heading").evaluate((heading) => {
          const text = heading.firstChild;
          if (!text || text.textContent?.replace(/\s+/g, " ") !== "Đôi chút sắc màu") {
            throw new Error("Vietnamese headline is missing its first line");
          }
          const range = document.createRange();
          range.selectNodeContents(text);
          return {
            lineCount: range.getClientRects().length,
            fits: range.getBoundingClientRect().width <= heading.clientWidth,
          };
        });
        expect(headlineLayout).toEqual({ lineCount: 1, fits: true });
      }
    }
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

  const vietnamese = await request.get("/vi/");
  expect(vietnamese.ok()).toBeTruthy();
  const vietnameseHtml = await vietnamese.text();
  expect(vietnameseHtml).toContain('<html lang="vi"');
  expect(vietnameseHtml).toContain("Lên kế hoạch ghé tiệm");
  expect(vietnameseHtml).toContain(salon.description.vi);
  expect(vietnameseHtml).toContain('name="robots" content="noindex, nofollow"');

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
