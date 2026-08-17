import { test, expect } from "@playwright/test";

test.describe("Phase 0 smoke", () => {
  test("home routes to the style guide", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /self-drive, done properly/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: /view the style guide/i }).click();
    await expect(page).toHaveURL(/\/styleguide/);
  });

  test("style guide renders primitives and the nine states", async ({
    page,
  }) => {
    await page.goto("/styleguide");
    await expect(
      page.getByRole("heading", { name: /the driveshare/i }),
    ).toBeVisible();

    // The nine mandatory states section is present.
    await expect(
      page.getByRole("heading", { name: /nine mandatory states/i }),
    ).toBeVisible();

    // Permission-denied panel proves StateBoundary hides content off-success.
    await expect(page.getByText(/don't have access/i).first()).toBeVisible();

    // Simulated markers are visible.
    await expect(page.getByText("Simulated").first()).toBeVisible();
  });

  test("segmented control switches the demo role", async ({ page }) => {
    await page.goto("/styleguide");
    await page.getByRole("tab", { name: "Host" }).click();
    await expect(page.getByText("Selected: host")).toBeVisible();
  });
});
