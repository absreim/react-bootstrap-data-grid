import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("grid/editing");
});

test("editing a cell via double click works", async ({ page }) => {
  const firstRowStrCell = page.getByRole("gridcell", { name: "1st row string"});
  await firstRowStrCell.dblclick();

  const firstRowStrCellInput = page.getByRole("textbox", { name: "Row 2, Column 2" });
  await expect(firstRowStrCellInput).toBeFocused();
  await firstRowStrCellInput.fill("1st row edited string");

  const fifthRowDateCell = page.getByRole("gridcell", {
    name: "1777939200000",
  });
  await fifthRowDateCell.dblclick();
  const fifthRowDateCellInput = page.getByLabel("Row 6, Column 4");
  await expect(fifthRowDateCellInput).toBeFocused();

  await fifthRowDateCellInput.fill("2027-01-01");
  await page.keyboard.press("Enter");

  const editedFifthRowDateCell = page.getByRole("gridcell", {
    name: "1798761600000",
  });
  await expect(editedFifthRowDateCell).toBeFocused();

  await firstRowStrCellInput.click();
  await expect(firstRowStrCellInput).toBeFocused();
  await page.keyboard.press("Escape");

  await expect(firstRowStrCell).toBeFocused();
  await expect(firstRowStrCell).toHaveText("1st row string");
});

test("in both select mode, only clicking on the select cell toggles selection", async ({ page }) => {
  const allowMultiSwitch = page.getByRole("checkbox", { name: "Allow Multi Select" });
  await allowMultiSwitch.check();

  const firstRowStrCell = page.getByRole("gridcell", { name: "1st row string" });
  await firstRowStrCell.click();

  const firstRowSelectCell = page.getByRole("gridcell", { name: "Select row 2" });
  await firstRowSelectCell.click();

  const firstRow = page.getByRole("row", { name: "Select row 2" });
  await expect(firstRow).toHaveAttribute("aria-selected", "true");


});
