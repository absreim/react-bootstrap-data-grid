import { expect, test } from "@playwright/test";

["single", "multi"].forEach((type) => {
  ["both", "column"].forEach((mode) => {
    test.describe(`focus tests for ${type} select in ${mode} mode`, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto("grid/selection");

        const multiToggle = page.getByRole("checkbox", {
          name: "Allow Multi Select",
        });
        await multiToggle.setChecked(type === "multi");

        const modeRadio = page
          .getByRole("group", { name: "Selection Mode" })
          .getByRole("radio", { name: mode === "both" ? "Both" : "Column" });
        await modeRadio.check();
      });

      test("grid has one tab stop, which follows the focused selection input", async ({
        page,
      }) => {
        const grid = page.getByRole("grid");
        const tabStops = grid.locator(
          '[tabindex]:not([tabindex^="-"]), input:not([tabindex])',
        );
        await expect(tabStops).toHaveCount(1);

        const inputs = grid
          .getByRole("gridcell", { name: /^Select row/ })
          .locator("input");
        await inputs.first().click();
        await expect(inputs.first()).toBeFocused();
        await expect(tabStops).toHaveCount(1);
        await expect(inputs.first()).toHaveAttribute("tabindex", "0");

        await page.keyboard.press("ArrowDown");
        await expect(inputs.nth(1)).toBeFocused();
        await expect(tabStops).toHaveCount(1);
        await expect(inputs.nth(1)).toHaveAttribute("tabindex", "0");

        await page.keyboard.press("Tab");
        await expect(grid.locator(":focus")).toHaveCount(0);
      });
    });
  });
});

test("selection inputs do not come before the rest of the page in the tab order", async ({
  page,
}) => {
  await page.goto("grid/selection");

  const selectionInputs = page
    .getByRole("gridcell", { name: /^Select row/ })
    .locator("input");
  await expect(selectionInputs).toHaveCount(5);

  // The first tab stop depends on the browser. For example, WebKit skips the
  // links and checkboxes above the grid.
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveCount(1);
  await expect(selectionInputs.and(page.locator(":focus"))).toHaveCount(0);
});
