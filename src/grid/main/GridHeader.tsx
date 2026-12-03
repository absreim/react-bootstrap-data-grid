import { FC, KeyboardEventHandler } from "react";
import getWidthStyles from "./getWidthStyles";
import classNames from "classnames";
import { CSS_PREFIX, DEFAULT_COL_WIDTH } from "../../common/constants";
import { GRID_HEADER_DATA_TEST_ID } from "../constants";
import { GridHeaderProps } from "./internalTypes";
import HeaderToggleButton from "../sort/HeaderToggleButton";
import sortOrderToAriaSort from "../../common/sorting/sortOrderToAriaSort";
import SelectHeaderCell from "../selection/SelectHeaderCell";

const GridHeader: FC<GridHeaderProps> = ({
  cols,
  vertScrollable,
  rowVariant,
  cellVariant,
  focusColIndex,
  cellFocusVariant,
  sortInfo,
  selectionInfo,
  selectionCellVariant,
  selectionCellFocusVariant,
}) => {
  const onKeyDown: KeyboardEventHandler<HTMLDivElement> | undefined =
    selectionInfo === null
      ? undefined
      : (event) => {
          console.log("grid header keydown listener");
          switch (event.key) {
            case " ": {
              selectionInfo.selectAllHandler();
              break;
            }
            default:
              return;
          }
        };

  const { sortingEnabled, sortColDef, setSortColDef } = sortInfo;
  const getSortButtonListener: (colName: string) => () => void =
    (colName) => () => {
      if (sortColDef?.name !== colName) {
        setSortColDef!({
          name: colName,
          order: "asc",
        });
        return;
      }

      if (sortColDef.order === "asc") {
        setSortColDef!({
          name: colName,
          order: "desc",
        });
        return;
      }

      setSortColDef!(null);
    };

  return (
    <div
      data-testid={GRID_HEADER_DATA_TEST_ID}
      role="rowgroup"
      className={classNames(
        vertScrollable ? ["position-sticky", "z-1", "top-0"] : [],
      )}
      onKeyDown={
        selectionInfo && selectionInfo.mode !== "column" ? onKeyDown : undefined
      }
    >
      <div
        role="row"
        className={classNames(
          "d-flex",
          "flex-row",
          rowVariant && `${CSS_PREFIX}-${rowVariant}`,
        )}
        display-rowindex={1}
        aria-rowindex={1}
      >
        {selectionInfo && selectionInfo.mode !== "row" && (
          <SelectHeaderCell
            style={
              selectionInfo.selectColWidth === null
                ? undefined
                : getWidthStyles(selectionInfo.selectColWidth)
            }
            selectWillDisableInput={
              selectionInfo.type === "single" &&
              selectionInfo.selectCheckboxState.indeterminate
            }
            handleSelectAll={selectionInfo.selectAllHandler}
            checkboxState={selectionInfo.selectCheckboxState}
            isSelectedForFocus={focusColIndex === 1}
            className={classNames(
              "rbdg-grid-cell",
              selectionCellVariant && `${CSS_PREFIX}-${selectionCellVariant}`,
              selectionCellFocusVariant &&
                `focus-ring-${selectionCellFocusVariant}`,
              {
                "rbdg-focusable-cell": focusColIndex === 1,
                "z-2": focusColIndex === 1,
              },
            )}
            enableKeyboardToggling={selectionInfo.mode === "column"}
          />
        )}
        {cols.map((col, index) => {
          const ariaColIndex =
            index + 1 + (selectionInfo && selectionInfo.mode !== "row" ? 1 : 0);
          const isFocused = focusColIndex === ariaColIndex;
          const cellVariantVal = cellVariant && cellVariant(col, index);
          const cellFocusVariantVal =
            cellFocusVariant && cellFocusVariant(col, index);
          const currentColSortingEnabled = sortingEnabled && col.sortable;

          return (
            <div
              tabIndex={isFocused && !currentColSortingEnabled ? 0 : -1}
              className={classNames(
                "rbdg-grid-cell",
                "fw-bold",
                cellVariantVal && `${CSS_PREFIX}-${cellVariantVal}`,
                cellFocusVariantVal && `focus-ring-${cellFocusVariantVal}`,
                {
                  "z-2": isFocused,
                  "rbdg-focusable-cell": isFocused && !currentColSortingEnabled,
                  "rbdg-sortable-header-cell": currentColSortingEnabled,
                },
              )}
              role="columnheader"
              key={col.name}
              aria-colindex={ariaColIndex}
              aria-sort={
                currentColSortingEnabled && sortColDef?.name === col.name
                  ? sortOrderToAriaSort(sortColDef.order)
                  : undefined
              }
              style={getWidthStyles(col.width || DEFAULT_COL_WIDTH)}
            >
              {currentColSortingEnabled ? (
                <HeaderToggleButton
                  tabIndex={isFocused ? 0 : -1}
                  colLabel={col.label}
                  sortOrder={
                    sortColDef?.name === col.name ? sortColDef.order : null
                  }
                  onClick={getSortButtonListener(col.name)}
                />
              ) : (
                col.label
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GridHeader;
