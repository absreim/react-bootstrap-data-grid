import { RowDef, RowId } from "../types";
import { SelectionCounts } from "./internalTypes";

/**
 * Counts the selected rows, as well as how many of them are hidden by filters.
 * Selected ids that do not correspond to an existing row are ignored.
 *
 * @internal
 */
const getSelectionCounts: (
  selectedSet: Set<RowId>,
  rows: RowDef[],
  filteredRows: RowDef[],
) => SelectionCounts = (selectedSet, rows, filteredRows) => {
  const countSelected: (rows: RowDef[]) => number = (rows) =>
    rows.filter(({ id }) => selectedSet.has(id)).length;
  const selected = countSelected(rows);

  return {
    selected,
    filteredOut: selected - countSelected(filteredRows),
  };
};

export default getSelectionCounts;
