import { AugFormattedRow } from "../../common/internalTypes";
import { FocusCoordinates } from "../focus/internalTypes";
import { GridProps } from "./types";
import { SortedRowsOutput } from "../../common/pipeline/useCombinedPipeline/useSortedRows";
import { RowData, RowId, SelectMode } from "../../common";
import { CheckboxState } from "../../common/selection/internalTypes";
import { HTMLAttributes } from "react";

export interface GridHeaderSelectionInfo {
  type: "single" | "multi";
  mode: SelectMode;
  selectAllHandler: () => void;
  selectCheckboxState: CheckboxState;
  selectColWidth: number | null;
}

export interface GridBodySelectionInfo {
  type: "single" | "multi";
  mode: SelectMode;
  getRowIsSelected: (id: RowId) => boolean;
  getToggleHandler: (id: RowId) => () => void;
  selectColWidth: number | null;
}

/**
 * Props interface for the GridHeader component
 *
 * @internal
 */
export interface GridHeaderProps {
  cols: GridProps["cols"];
  vertScrollable: boolean;
  rowVariant: GridProps["headerRowVariant"];
  cellVariant: GridProps["headerCellVariant"];
  focusColIndex: number | null;
  cellFocusVariant: GridProps["headerCellFocusVariant"];
  sortInfo: Omit<SortedRowsOutput, "sortedRows">;
  selectionCellVariant: GridProps["headerSelectionCellVariant"];
  selectionCellFocusVariant: GridProps["headerSelectionCellFocusVariant"];

  /**
   * `undefined` value for ths prop means that selection is disabled for the
   * grid.
   */
  selectionInfo: GridHeaderSelectionInfo | null;
}

/**
 * Props interface for the GridBody component
 *
 * @internal
 */
export interface GridBodyProps {
  augFormattedRows: AugFormattedRow[];
  cols: GridProps["cols"];
  rowVariant: GridProps["bodyRowVariant"];
  cellVariant: GridProps["bodyCellVariant"];
  focusCoords: FocusCoordinates;
  cellFocusVariant: GridProps["bodyCellFocusVariant"];
  selectionCellVariant: GridProps["bodySelectionCellVariant"];
  selectionCellFocusVariant: GridProps["bodySelectionCellFocusVariant"];

  /**
   * `undefined` value for ths prop means that selection is disabled for the
   * grid.
   */
  selectionInfo: GridBodySelectionInfo | null;
  gridId: string;
  editModel: GridProps["editModel"];
}

export interface GridBodyRowSelectionInfo {
  selectionCellVariant: GridProps["bodySelectionCellVariant"];
  selectionCellFocusVariant: GridProps["bodySelectionCellFocusVariant"];
  rowIsSelected: boolean;
  toggleHandler: () => void;
  selectType: GridBodySelectionInfo["type"];
  selectMode: GridBodySelectionInfo["mode"];
  selectColWidth: GridBodySelectionInfo["selectColWidth"];
}

export type GridBodyRowProps = {
  id: RowId;
  displayRowIndex: number;
  displayRowArrayIndex: number;
  augFormattedRow: AugFormattedRow;
  cols: GridBodyProps["cols"];
  focusCoords: FocusCoordinates;
  cellVariant: GridProps["bodyCellVariant"];
  cellFocusVariant: GridProps["bodyCellFocusVariant"];
  gridId: GridBodyProps["gridId"];

  /**
   * `null` value implies selection is disabled for the grid
   */
  selectionInfo: GridBodyRowSelectionInfo | null;
  editCallback: ((rowData: RowData) => void) | null;
} & Pick<HTMLAttributes<HTMLDivElement>, "aria-rowindex" | "className">;

export interface StringValue {
  type: "string";
  value: string;
}

export interface NumberValue {
  type: "number";
  value: number;
}

export interface DateValue {
  type: "date";
  value: Date;
}

export type DatetimeValue = {
  type: "datetime";
  value: Date;
};

export type EditableValue =
  | StringValue
  | NumberValue
  | DateValue
  | DatetimeValue;

export type GridBodyCellProps<V extends EditableValue> = {
  editableValue: V;
  editCallback: ((value: V) => void) | null;
  formattedValue: string;
  isFocused: boolean;
  inputId: string;
} & Pick<
  HTMLAttributes<HTMLDivElement>,
  "style" | "className" | "aria-colindex" | "aria-rowindex"
>;
