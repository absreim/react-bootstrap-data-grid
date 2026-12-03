import { FC } from "react";
import classNames from "classnames";
import { CSS_PREFIX } from "../../common/constants";
import { GRID_BODY_DATA_TEST_ID } from "../constants";
import { GridBodyProps, GridBodyRowSelectionInfo } from "./internalTypes";
import { RowId } from "../../common";
import GridBodyRow from "./GridBodyRow";

const GridBody: FC<GridBodyProps> = ({
  augFormattedRows,
  cols,
  rowVariant,
  cellVariant,
  focusCoords,
  cellFocusVariant,
  selectionInfo,
  gridId,
  selectionCellVariant,
  selectionCellFocusVariant,
  editModel,
}) => {
  function getRowSelectionInfo(rowId: RowId): GridBodyRowSelectionInfo | null {
    if (!selectionInfo) {
      return null;
    }

    return {
      selectionCellVariant,
      selectionCellFocusVariant,
      rowIsSelected: selectionInfo.getRowIsSelected(rowId),
      toggleHandler: selectionInfo.getToggleHandler(rowId),
      selectType: selectionInfo.type,
      selectMode: selectionInfo.mode,
      selectColWidth: selectionInfo.selectColWidth,
    };
  }

  return (
    <div role="rowgroup" data-testid={GRID_BODY_DATA_TEST_ID}>
      {augFormattedRows.map((row, displayRowArrayIndex) => {
        const ariaRowIndex = row.prePaginationIndex + 2;
        const displayRowIndex = displayRowArrayIndex + 2;
        const rowSelectionInfo = getRowSelectionInfo(row.id);

        return (
          <GridBodyRow
            key={row.id}
            id={row.id}
            aria-rowindex={ariaRowIndex}
            className={classNames(
              "d-flex",
              "flex-row",
              rowVariant &&
                rowVariant(row, displayRowArrayIndex) &&
                `${CSS_PREFIX}-${rowVariant(row, displayRowArrayIndex)}`,
            )}
            displayRowIndex={displayRowIndex}
            displayRowArrayIndex={displayRowArrayIndex}
            augFormattedRow={row}
            cols={cols}
            focusCoords={focusCoords}
            cellVariant={cellVariant}
            cellFocusVariant={cellFocusVariant}
            gridId={gridId}
            selectionInfo={rowSelectionInfo}
            editCallback={
              editModel ? editModel.getUpdateCallback(row.id) : null
            }
          />
        );
      })}
    </div>
  );
};

export default GridBody;
