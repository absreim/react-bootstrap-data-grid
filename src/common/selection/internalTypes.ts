/**
 * Indicates whether a grid or table has all, some, or now rows selected when
 * in multiselect mode.
 *
 * @internal
 */
export type MultiExistingSelection = "full" | "partial" | "none";

/**
 * Indicates the selection mode of a grid or table is in single selection mode.
 * Also whether a selection exists.
 *
 * @internal
 */
export interface SingleSelectionInfo {
  selectType: "single";
  existingSelection: boolean;
}

/**
 * Indicates the selection mode of a grid or table is in multiselect mode.
 * Also indicates whether a full, partial, or no selection exists.
 *
 * @internal
 */
export interface MultiSelectionInfo {
  selectType: "multi";
  existingSelection: "full" | "partial" | "none";
}

/**
 * Indicates the selection mode of a grid or table and contains metadata
 * on whether selections exist.
 *
 * @internal
 */
export type SelectionInfo = SingleSelectionInfo | MultiSelectionInfo;

/**
 * Describes the state of a checkbox can be set to be indeterminate in addition
 * to the being disabled. Useful for the select all header cell checkbox common
 * to both the table and grid.
 *
 * @internal
 */
export interface CheckboxState {
  indeterminate: boolean;
  checked: boolean;
  disabled: boolean;
  description: string;
}

/**
 * Number of rows selected in total and the number of those rows that are
 * currently filtered out.
 *
 * @internal
 */
export interface SelectionCounts {
  selected: number;
  filteredOut: number;
}
