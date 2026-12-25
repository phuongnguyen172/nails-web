import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ timezoneId: "America/Los_Angeles" });

test("selects a service and keeps only eligible technician preferences", async ({ page }) => {
  await page.goto("/");
  await page.locator("#services").getByRole("link", { name: "Booking preview" }).click();
  await expect(page).toHaveURL("/booking/");
  await expect(
    page.getByText("Appointment scheduling is unavailable.", { exact: false }),
  ).toBeVisible();

  const services = page.getByRole("group", { name: "Choose a service" });
  const technicians = page.getByRole("group", { name: "Choose a technician" });
  const summary = page.getByRole("region", { name: "Your selection" });
  const manicure = services.getByRole("radio", { name: /Classic manicure/ });
  await manicure.focus();
  await page.keyboard.press("Space");
  await expect(manicure).toBeChecked();
  await technicians.getByRole("radio", { name: "Sample technician A" }).check();
  await expect(summary).toContainText("Classic manicure");
  await expect(summary).toContainText("Sample technician A");
  await expect(summary).toContainText("30 min");

  await services.getByRole("radio", { name: /Gel manicure/ }).check();
  await expect(technicians.getByRole("radio", { name: "Sample technician A" })).toBeChecked();
  await services.getByRole("radio", { name: /Nail art/ }).check();
  await expect(technicians.getByRole("radio", { name: "Sample technician A" })).toHaveCount(0);
  await expect(technicians.getByRole("radio", { name: "No preference" })).toBeChecked();
  await expect(summary).toContainText("60 min");

  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("switches the booking route to Vietnamese and fits a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/booking/");
  await page.getByRole("link", { name: "Tiếng Việt" }).click();
  await expect(page).toHaveURL("/vi/booking/");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.getByRole("heading", { name: "Lên lịch làm móng" })).toBeVisible();
  await page.getByRole("radio", { name: /Sơn gel móng tay/ }).check();
  await expect(page.getByRole("region", { name: "Lựa chọn của bạn" })).toContainText("45 phút");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
});

test("shows salon-local times that fit the chosen technician's shift", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-20T18:00:00Z"));
  await page.goto("/booking/");
  await page.getByRole("radio", { name: /Gel manicure/ }).check();

  const date = page.getByLabel("Choose a date");
  const times = page.getByRole("group", { name: "Available times" });
  const summary = page.getByRole("region", { name: "Your selection" });
  await expect(date).toHaveValue("2026-12-21");
  await expect(times).toContainText("Asia/Ho_Chi_Minh");
  await expect(times.getByRole("radio", { name: "11:30 AM", exact: true })).toHaveCount(0);
  await times.getByRole("radio", { name: "9:00 AM", exact: true }).check();
  await expect(summary).toContainText("Appointment time");
  await expect(summary).toContainText("Dec 21, 2026");

  const technicians = page.getByRole("group", { name: "Choose a technician" });
  await technicians.getByRole("radio", { name: "Sample technician B" }).check();
  await expect(times.getByRole("status")).toContainText("No times fit");
  await expect(summary).not.toContainText("Appointment time");

  await date.selectOption("2026-12-22");
  await expect(times.getByRole("radio", { name: "9:00 AM", exact: true })).toHaveCount(0);
  await expect(times.getByRole("radio", { name: "10:30 AM", exact: true })).toBeVisible();
  await technicians.getByRole("radio", { name: "No preference" }).check();
  await expect(times.getByRole("radio", { name: "9:00 AM", exact: true })).toBeVisible();
  await expect(times.getByRole("radio", { name: "10:30 AM", exact: true })).toHaveCount(1);
});
