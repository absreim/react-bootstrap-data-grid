import { Page } from "@playwright/test";

export const filterByStrCol: (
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
