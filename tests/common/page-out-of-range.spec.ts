import { expect, Page, test } from "@playwright/test";
import { pageSizeSelectorLabel } from "../constants";
import { filterByStrCol } from "./filterByStrCol";

const disableStrColFilter: (page: Page) => Promise<void> = async (page) => {
  const toggle = page.getByRole("checkbox", {
    name: "String Column Column Filter Toggle",
  });
  if (!(await toggle.isVisible())) {
    await page.getByRole("button", { name: "Filtering" }).click();
  }
  await toggle.uncheck();
  await page.getByRole("button", { name: "Submit" }).click();
};

[
  { name: "table", url: "selection/counter", cellRole: "cell" as const },
  {
    name: "pro table",
    url: "selection/counter/pro",
    cellRole: "cell" as const,
  },
  {
    name: "grid",
    url: "selection/counter/grid",
    cellRole: "gridcell" as const,
  },
].forEach(({ name, url, cellRole }) => {
  ["uncontrolled", "controlled"].forEach((mode) => {
    test.describe(`${name} with ${mode} pagination`, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(url);
        await page
          .getByRole("checkbox", { name: "Use Controlled Pagination" })
          .setChecked(mode === "controlled");
      });

      test("shows the last page if filtering removes the current page", async ({
        page,
      }) => {
        const pageSelector = page.getByTestId("rbdg-page-selector");
        const activePage = pageSelector.locator('li[aria-current="page"]');
        await pageSelector.getByRole("link", { name: "Last" }).click();
        await expect(activePage).toHaveText("5");

        // matches 12 rows: 1, 10 through 19, and 21
        await filterByStrCol(page, "1", "Contains");
        await expect(activePage).toHaveText("3");
        await expect(
          page.getByRole(cellRole, { name: "21th row string" }),
        ).toBeVisible();

        await pageSelector.getByRole("link", { name: "Previous" }).click();
        await expect(activePage).toHaveText("2");
        await expect(
          page.getByRole(cellRole, { name: "14th row string" }),
        ).toBeVisible();
      });

      test("shows the last page if the current page's rows are removed", async ({
        page,
      }) => {
        const pageSelector = page.getByTestId("rbdg-page-selector");
        const activePage = pageSelector.locator('li[aria-current="page"]');
        await pageSelector.getByRole("link", { name: "Last" }).click();
        await expect(activePage).toHaveText("5");

        await page.getByRole("checkbox", { name: "Use Fewer Rows" }).check();
        await expect(activePage).toHaveText("2");
        await expect(
          page.getByRole(cellRole, { name: "7th row string" }),
        ).toBeVisible();
      });

      test("first page is shown after a filter with no matches is removed", async ({
        page,
      }) => {
        const pageSelector = page.getByTestId("rbdg-page-selector");
        await filterByStrCol(page, "no matches");
        await expect(page.getByRole(cellRole, { name: "row" })).toHaveCount(0);
        for (const linkName of ["First", "Previous", "Next", "Last"]) {
          await expect(
            pageSelector.getByRole("listitem").filter({
              has: page.getByRole("link", { name: linkName }),
            }),
          ).toContainClass("disabled");
        }
        await page
          .getByRole("combobox", { name: pageSizeSelectorLabel })
          .selectOption({ label: "10" });

        await disableStrColFilter(page);
        await expect(
          pageSelector.locator('li[aria-current="page"]'),
        ).toHaveText("1");
        await expect(
          page.getByRole(cellRole, { name: "1st row string" }),
        ).toBeVisible();
      });
    });
  });
});
