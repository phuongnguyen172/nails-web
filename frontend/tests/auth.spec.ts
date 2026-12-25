import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const entry of [
  {
    home: "/",
    auth: "/auth/",
    language: "en",
    link: "Account",
    title: "Your account",
    back: "Back to home",
  },
  {
    home: "/vi/",
    auth: "/vi/auth/",
    language: "vi",
    link: "Tài khoản",
    title: "Tài khoản của bạn",
    back: "Về trang chủ",
  },
]) {
  test(`opens the ${entry.language} account page from the static website`, async ({ page }) => {
    await page.goto(entry.home);
    await page.getByRole("link", { name: entry.link, exact: true }).click();
    await expect(page).toHaveURL(entry.auth);
    await expect(page.locator("html")).toHaveAttribute("lang", entry.language);
    await expect(page.getByRole("heading", { name: entry.title })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    await expect(page.getByRole("status")).toBeVisible();

    const accessibility = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(accessibility.violations).toEqual([]);

    await page.getByRole("link", { name: entry.back }).click();
    await expect(page).toHaveURL(entry.home);
  });
}
