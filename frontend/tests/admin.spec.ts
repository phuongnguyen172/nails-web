import { expect, test } from "@playwright/test";

test("serves staff dashboard shells without exposing staff data to signed-out visitors", async ({
  page,
}) => {
  for (const [route, language, title] of [
    ["/admin/", "en", "Staff dashboard"],
    ["/vi/admin/", "vi", "Quản lý tiệm"],
  ]) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    await expect(page.getByRole("status")).toHaveText(
      /staff access is unavailable|sign in through your staff account|sau khi thiết lập đăng nhập|đăng nhập bằng tài khoản nhân viên/i,
    );
    await expect(page.getByRole("button", { name: /Add service|Thêm dịch vụ/ })).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: /Services and prices|Dịch vụ và bảng giá/ }),
    ).toHaveCount(0);
  }
});
