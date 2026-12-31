import { expect, Locator, Page, test } from "@playwright/test";
import Papa from "papaparse";
import { downloadAndRead } from "../util";
import { toolbarUiContainerTestId } from "../constants";
import { filterByStrCol } from "./filterByStrCol";

const counterTestId = "rbdg-selection-counter";

const openExport: (page: Page) => Promise<void> = async (page) => {
  await page.getByRole("button", { name: "Export" }).click();
};

const getSelectedOption: (page: Page, count: string) => Locator = (
  page,
  count,
) => page.getByRole("radio", { name: `Selected rows only (${count})` });

const exportFile: (page: Page) => Promise<string> = (page) =>
  downloadAndRead(page, page.getByTestId(toolbarUiContainerTestId));

const exportIds: (page: Page) => Promise<string[]> = async (page) =>
  JSON.parse(await exportFile(page)).map(({ id }: { id: string }) => id);

[
  {
    name: "table",
    url: "selection/uncontrolled",
    cellRole: "cell" as const,
  },
  {
    name: "pro table",
    url: "selection/uncontrolled/pro",
    cellRole: "cell" as const,
  },
  {
    name: "grid",
    url: "selection/uncontrolled/grid",
    cellRole: "gridcell" as const,
  },
].forEach(({ name, url, cellRole }) => {
  const clickRow: (page: Page, ordinal: string) => Promise<void> = async (
    page,
    ordinal,
  ) =>
    page
      .getByRole(cellRole, { name: `${ordinal} row string`, exact: true })
      .click();

  const expectSelected: (
    page: Page,
    ordinal: string,
    selected: boolean,
  ) => Promise<void> = async (page, ordinal, selected) =>
    expect(
      page.getByRole("row", { name: `${ordinal} row string` }),
    ).toHaveAttribute("aria-selected", String(selected));

  test.describe(`${name} uncontrolled selection`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(url);
    });

    test("only one row can be selected in single mode", async ({ page }) => {
      const counter = page.getByTestId(counterTestId);
      await expect(counter).toHaveText("0 rows selected");

      await clickRow(page, "1st");
      await expectSelected(page, "1st", true);

      await clickRow(page, "3rd");
      await expectSelected(page, "1st", false);
      await expectSelected(page, "3rd", true);
      await expect(counter).toHaveText("1 row selected");

      await clickRow(page, "3rd");
      await expectSelected(page, "3rd", false);
      await expect(counter).toHaveText("0 rows selected");
    });

    test("multiple rows can be selected across pages", async ({ page }) => {
      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();
      await clickRow(page, "1st");
      await clickRow(page, "3rd");
      await page.getByRole("link", { name: "Next" }).click();
      await clickRow(page, "6th");
      await expect(page.getByTestId(counterTestId)).toHaveText(
        "3 rows selected",
      );

      await page.getByRole("link", { name: "Previous" }).click();
      await expectSelected(page, "1st", true);
      await expectSelected(page, "2nd", false);
      await expectSelected(page, "3rd", true);
    });

    test("select all works", async ({ page }) => {
      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();
      const counter = page.getByTestId(counterTestId);
      await page.getByRole("checkbox", { name: "Select all rows" }).click();
      await expect(counter).toHaveText("8 rows selected");
      await page.getByRole("checkbox", { name: "Deselect all rows" }).click();
      await expect(counter).toHaveText("0 rows selected");
    });

    test("initial selection is used in both modes", async ({ page }) => {
      const counter = page.getByTestId(counterTestId);
      await page
        .getByRole("checkbox", { name: "Use Initial Selection" })
        .check();
      await expect(counter).toHaveText("1 row selected");
      await expectSelected(page, "2nd", true);

      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();
      await expect(counter).toHaveText("2 rows selected");
      await expectSelected(page, "2nd", true);
      await page.getByRole("link", { name: "Next" }).click();
      await expectSelected(page, "7th", true);

      await clickRow(page, "7th");
      await expect(counter).toHaveText("1 row selected");
    });

    test("selected rows that are removed are ignored", async ({ page }) => {
      await page.getByRole("checkbox", { name: "Allow Multi Select" }).check();
      await page.getByRole("link", { name: "Next" }).click();
      await clickRow(page, "7th");
      const counter = page.getByTestId(counterTestId);
      await expect(counter).toHaveText("1 row selected");

      // removes the 7th and 8th rows
      await page.getByRole("checkbox", { name: "Use Fewer Rows" }).check();
      await expect(counter).toHaveText("0 rows selected");

      // The control should not offer to deselect rows that do not exist.
      const selectAll = page.getByRole("checkbox", { name: "Select all rows" });
      await expect(selectAll).toHaveJSProperty("indeterminate", false);
      await selectAll.click();
      await expect(counter).toHaveText("6 rows selected");
      await expect(
        page.getByRole("checkbox", { name: "Deselect all rows" }),
      ).toHaveJSProperty("indeterminate", false);
    });
  });

  [false, true].forEach((controlled) => {
    test.describe(`${name} export of ${controlled ? "controlled" : "uncontrolled"} selection`, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(url);
        if (controlled) {
          await page
            .getByRole("checkbox", { name: "Use Controlled Selection" })
            .check();
        }
      });

      test("multiple selected rows", async ({ page }) => {
        await page
          .getByRole("checkbox", { name: "Allow Multi Select" })
          .check();
        // The rows should be exported in their original order.
        await clickRow(page, "4th");
        await clickRow(page, "1st");
        await page.getByRole("link", { name: "Next" }).click();
        await clickRow(page, "6th");

        await openExport(page);
        const selectedOption = getSelectedOption(page, "3 rows");
        await expect(selectedOption).not.toBeChecked();
        expect(await exportIds(page)).toHaveLength(8);

        await selectedOption.check();
        expect(await exportIds(page)).toEqual(["row-1", "row-4", "row-6"]);

        await page.getByRole("radio", { name: "CSV" }).check();
        const { data } = Papa.parse<{ id: string }>(await exportFile(page), {
          header: true,
        });
        expect(data.map(({ id }) => id)).toEqual(["row-1", "row-4", "row-6"]);
      });

      test("single selected row", async ({ page }) => {
        await clickRow(page, "2nd");
        await openExport(page);
        await getSelectedOption(page, "1 row").check();
        expect(await exportIds(page)).toEqual(["row-2"]);
      });

      test("rows that are filtered out or on other pages are included", async ({
        page,
      }) => {
        await page
          .getByRole("checkbox", { name: "Allow Multi Select" })
          .check();
        await clickRow(page, "1st");
        await clickRow(page, "4th");
        await page.getByRole("link", { name: "Next" }).click();
        await clickRow(page, "8th");

        // matches only the 1st row
        await filterByStrCol(page, "1st row string");
        await openExport(page);
        await expect(
          page.getByRole("radio", { name: "After filters applied (1 row)" }),
        ).toBeVisible();
        await expect(
          page.getByRole("radio", { name: "Current page only (1 row)" }),
        ).toBeVisible();
        await getSelectedOption(page, "3 rows").check();
        expect(await exportIds(page)).toEqual(["row-1", "row-4", "row-8"]);
      });

      test("count updates while the form is open", async ({ page }) => {
        await openExport(page);
        await getSelectedOption(page, "0 rows").check();
        // The form covers the leftmost columns.
        await page.getByRole(cellRole, { name: "2026-03-03T03:03" }).click();
        await expect(getSelectedOption(page, "1 row")).toBeChecked();
        expect(await exportIds(page)).toEqual(["row-3"]);
      });
    });
  });
});
