import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("grid/editing");
});

test("editing a cell via double click works", async ({ page }) => {
  const firstRowStrCell = page.getByRole("gridcell", {
    name: "1st row string",
  });
  await firstRowStrCell.dblclick();

  const firstRowStrCellInput = page.getByRole("textbox", {
    name: "Row 2, Column 2",
  });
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

test("editing a cell via keyboard works", async ({ page }) => {
  const selectModeGroup = page.getByRole("group", { name: "Selection Mode" });
  const colOption = selectModeGroup.getByRole("radio", { name: "Column" });
  await colOption.check();

  const lastPageLink = page.getByRole("link", { name: "Last" });
  await lastPageLink.click();

  const lastRowDatetimeCell = page.getByRole("gridcell", {
    name: "2028-01-01T01:01",
  });
  await lastRowDatetimeCell.click();
  await page.keyboard.press("Enter");
  const lastRowDatetimeInput = page.getByLabel("Row 26, Column 5");
  await expect(lastRowDatetimeInput).toBeFocused();

  await lastRowDatetimeInput.fill("2029-09-09T09:09");
  await page.keyboard.press("Enter");
  const editedLastRowDatetimeCell = page.getByRole("gridcell", {
    name: "2029-09-09T09:09",
  });
  await expect(editedLastRowDatetimeCell).toBeFocused();
});

test("in both select mode, only clicking on the select cell or using the keyboard toggles selection", async ({
  page,
}) => {
  const allowMultiSwitch = page.getByRole("checkbox", {
    name: "Allow Multi Select",
  });
  await allowMultiSwitch.check();

  const firstRowStrCell = page.getByRole("gridcell", {
    name: "1st row string",
  });
  await firstRowStrCell.click();

  const firstRowSelectCell = page.getByRole("gridcell", {
    name: "Select row 2",
  });
  await firstRowSelectCell.click();

  const firstRow = page.getByRole("row", { name: "Select row 2" });
  await expect(firstRow).toHaveAttribute("aria-selected", "true");

  await firstRowStrCell.click();
  await page.keyboard.press("Space");
  await expect(firstRow).toHaveAttribute("aria-selected", "false");

  await page.keyboard.press("Space");
  await expect(firstRow).toHaveAttribute("aria-selected", "true");
});

test("in row select mode, using the keyboard still works to toggle selection", async ({
  page,
}) => {
  const selectModeGroup = page.getByRole("group", { name: "Selection Mode" });
  const rowOption = selectModeGroup.getByRole("radio", { name: "Row" });
  await rowOption.check();

  const firstRowStrCell = page.getByRole("gridcell", {
    name: "1st row string",
  });
  await firstRowStrCell.click();

  await page.keyboard.press("Space");
  const firstRow = page.getByRole("row", { name: "1st row string" });
  await expect(firstRow).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("Space");
  await expect(firstRow).toHaveAttribute("aria-selected", "false");
});
