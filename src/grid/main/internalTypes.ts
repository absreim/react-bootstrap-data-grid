import { AugFormattedRow } from "../../common/internalTypes";
import { FocusCoordinates } from "../focus/internalTypes";
import { GridProps } from "./types";
import { SortedRowsOutput } from "../../common/pipeline/useCombinedPipeline/useSortedRows";
import { RowId, SelectMode } from "../../common";
import { CheckboxState } from "../../common/selection/internalTypes";
import { HTMLAttributes } from "react";

export interface GridHeaderSelectionInfo {
  mode: SelectMode;
  selectAllHandler: () => void;
  selectCheckboxState: CheckboxState;
}

export interface GridBodySelectionInfo {
  type: "single" | "multi";
  mode: SelectMode;
  getRowIsSelected: (id: RowId) => boolean;
  getToggleHandler: (id: RowId) => () => void;
}

/**
 * Props interface for the GridHeader component
 *
 * @internal
 */
export interface GridHeaderProps {
  cols: GridProps["cols"];
  vertScrollable: boolean;
  rowVariant?: GridProps["headerRowVariant"];
  cellVariant?: GridProps["headerCellVariant"];
  focusColIndex: number | null;
  cellFocusVariant?: GridProps["headerCellFocusVariant"];
  sortInfo: Omit<SortedRowsOutput, "sortedRows">;
  selectionCellVariant?: GridProps["headerSelectionCellVariant"];
  selectionCellFocusVariant?: GridProps["headerSelectionCellFocusVariant"];

  /**
   * `undefined` value for ths prop means that selection is disabled for the
   * grid.
   */
  selectionInfo?: GridHeaderSelectionInfo;
}

/**
 * Props interface for the GridBody component
 *
 * @internal
 */
export interface GridBodyProps {
  augFormattedRows: AugFormattedRow[];
  cols: GridProps["cols"];
  rowVariant?: GridProps["bodyRowVariant"];
  cellVariant?: GridProps["bodyCellVariant"];
  focusCoords: FocusCoordinates;
  cellFocusVariant?: GridProps["bodyCellFocusVariant"];
  selectionCellVariant?: GridProps["bodySelectionCellVariant"];
  selectionCellFocusVariant?: GridProps["bodySelectionCellFocusVariant"];

  /**
   * `undefined` value for ths prop means that selection is disabled for the
   * grid.
   */
  selectionInfo?: GridBodySelectionInfo;
  gridId: string;
}

export interface GridBodyRowSelectionInfo {
  selectionCellVariant: GridProps["bodySelectionCellVariant"];
  selectionCellFocusVariant: GridProps["bodySelectionCellFocusVariant"];
  rowIsSelected: boolean;
  toggleHandler: () => void;
  selectType: GridBodySelectionInfo["type"];
  selectMode: GridBodySelectionInfo["mode"];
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
} & Pick<
  HTMLAttributes<HTMLDivElement>,
  "aria-rowindex" | "className"
>;
