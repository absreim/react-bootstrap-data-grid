import { expect, Page, test } from "@playwright/test";
import { pageSizeSelectorLabel } from "../constants";

const counterTestId = "rbdg-selection-counter";

const filterByStrCol: (
  page: Page,
  value: string,
  operator?: "Ends With" | "Contains",
) => Promise<void> = async (page, value, operator = "Ends With") => {
  await page.getByRole("button", { name: "Filtering" }).click();
  await page
    .getByRole("checkbox", { name: "String Column Column Filter Toggle" })
    .check();
  await page
    .getByRole("combobox", {
      name: "String Column Column Filter Operator Selection",
    })
    .selectOption({ label: operator });
  await page
    .getByRole("textbox", { name: "String Column Column Filter Value" })
    .fill(value);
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
  test.describe(`${name} selection counter`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(url);
    });

    test("counts selected rows across pages", async ({ page }) => {
      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();
      const counter = page.getByTestId(counterTestId);
      await expect(counter).toHaveText("0 rows selected");

      await page.getByRole(cellRole, { name: "1st row string" }).click();
      await expect(counter).toHaveText("1 row selected");

      await page.getByRole("link", { name: "Next" }).click();
      await page.getByRole(cellRole, { name: "6th row string" }).click();
      await expect(counter).toHaveText("2 rows selected");

      await page.getByRole(cellRole, { name: "6th row string" }).click();
      await expect(counter).toHaveText("1 row selected");
    });

    test("counts selected rows that are filtered out", async ({ page }) => {
      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();
      const counter = page.getByTestId(counterTestId);
      for (const ordinal of ["1st", "2nd", "4th"]) {
        await page
          .getByRole(cellRole, { name: `${ordinal} row string` })
          .click();
      }
      await expect(counter).toHaveText("3 rows selected");

      await filterByStrCol(page, "th row string");
      await expect(counter).toHaveText("3 rows selected (2 filtered out)");

      await page
        .getByRole(cellRole, { name: "4th row string", exact: true })
        .click();
      await expect(counter).toHaveText("2 rows selected (2 filtered out)");
    });

    test("select all selects and deselects every row by id", async ({
      page,
    }) => {
      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();
      const counter = page.getByTestId(counterTestId);

      await page.getByRole("checkbox", { name: "Select all rows" }).click();
      await expect(counter).toHaveText("25 rows selected");
      await expect(
        page.getByRole("row", { name: "1st row string" }),
      ).toHaveAttribute("aria-selected", "true");

      const deselectAll = page.getByRole("checkbox", {
        name: "Deselect all rows",
      });
      await expect(deselectAll).toHaveJSProperty("indeterminate", false);
      await deselectAll.click();
      await expect(counter).toHaveText("0 rows selected");
    });

    test("number of pages is based on filtered rows", async ({ page }) => {
      const pageSelector = page.getByTestId("rbdg-page-selector");
      await expect(pageSelector.getByRole("link", { name: "5" })).toBeVisible();

      // matches only the first row
      await filterByStrCol(page, "1st row string");
      await expect(pageSelector.getByRole("link", { name: "1" })).toBeVisible();
      await expect(pageSelector.getByRole("link", { name: "2" })).toHaveCount(
        0,
      );
    });

    test("select all works if numeric ids overlap with row indices", async ({
      page,
    }) => {
      await page.getByRole("checkbox", { name: "Use Numeric Ids" }).check();
      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();

      await page.getByRole("checkbox", { name: "Select all rows" }).click();
      await expect(page.getByTestId(counterTestId)).toHaveText(
        "25 rows selected",
      );
    });

    test("select all checkbox distinguishes partial and full selections", async ({
      page,
    }) => {
      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();
      await page.getByRole("checkbox", { name: "Select all rows" }).click();
      const headerCheckbox = page.getByRole("checkbox", {
        name: "Deselect all rows",
      });
      await expect(headerCheckbox).toHaveJSProperty("indeterminate", false);

      const firstRowCell = page.getByRole(cellRole, { name: "1st row string" });
      await firstRowCell.click();
      await expect(page.getByTestId(counterTestId)).toHaveText(
        "24 rows selected",
      );
      await expect(headerCheckbox).toHaveJSProperty("indeterminate", true);

      await firstRowCell.click();
      await expect(headerCheckbox).toHaveJSProperty("indeterminate", false);
    });

    test("last page and page size changes respect filtered rows", async ({
      page,
    }) => {
      // matches 12 rows: 1, 10 through 19, and 21
      await filterByStrCol(page, "1", "Contains");
      const pageSelector = page.getByTestId("rbdg-page-selector");
      const activePage = pageSelector.locator('li[aria-current="page"]');
      const lastRowCell = page.getByRole(cellRole, { name: "21th row string" });

      await pageSelector.getByRole("link", { name: "Last" }).click();
      await expect(activePage).toHaveText("3");
      await expect(lastRowCell).toBeVisible();

      // page 3 no longer exists with 10 rows per page
      await page
        .getByRole("combobox", { name: pageSizeSelectorLabel })
        .selectOption({ label: "10" });
      await expect(activePage).toHaveText("2");
      await expect(lastRowCell).toBeVisible();
    });

    test("pagination controls only wrap if there is not enough space", async ({
      page,
    }) => {
      await page.getByRole(cellRole, { name: "1st row string" }).click();
      await filterByStrCol(page, "th row string");
      const counter = page.getByTestId(counterTestId);
      await expect(counter).toHaveText("1 row selected (1 filtered out)");

      const controls = [
        counter,
        page.getByTestId("rbdg-page-size-selector"),
        page.getByTestId("rbdg-page-selector"),
      ];
      const getBoxes = async () =>
        Promise.all(controls.map(async (c) => (await c.boundingBox())!));

      const [wideCounter, , widePageSelector] = await getBoxes();
      expect(widePageSelector.y).toBeLessThan(
        wideCounter.y + wideCounter.height,
      );

      const width = 375;
      await page.setViewportSize({ width, height: 812 });
      await expect(async () => {
        const boxes = await getBoxes();
        for (const box of boxes) {
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
        }
        expect(boxes[2].y).toBeGreaterThanOrEqual(boxes[0].y + boxes[0].height);
      }).toPass({ timeout: 5000 });
    });

    test("can be hidden", async ({ page }) => {
      const counter = page.getByTestId(counterTestId);
      await expect(counter).toBeVisible();

      const hideSwitch = page.getByRole("checkbox", {
        name: "Hide Selection Counter",
      });
      await hideSwitch.check();
      await expect(counter).toHaveCount(0);
      await expect(page.getByTestId("rbdg-page-size-selector")).toBeVisible();
      await expect(page.getByTestId("rbdg-page-selector")).toBeVisible();

      await hideSwitch.uncheck();
      await expect(counter).toBeVisible();
    });

    test("works in single select mode", async ({ page }) => {
      const counter = page.getByTestId(counterTestId);
      await page.getByRole(cellRole, { name: "1st row string" }).click();
      await expect(counter).toHaveText("1 row selected");

      await filterByStrCol(page, "th row string");
      await expect(counter).toHaveText("1 row selected (1 filtered out)");
    });
  });
});

test("counter is not shown if selection is not enabled", async ({ page }) => {
  await page.goto("grid/pagination");
  await expect(page.getByTestId("rdbg-pagination-ui-container")).toBeVisible();
  await expect(page.getByTestId(counterTestId)).toHaveCount(0);
});
