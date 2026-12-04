import { GridBodyRowProps } from "./internalTypes";
import { FC, KeyboardEventHandler } from "react";
import classNames from "classnames";
import { CSS_PREFIX, DEFAULT_COL_WIDTH } from "../../common/constants";
import getWidthStyles from "./getWidthStyles";
import { FormattedRow } from "../../common";
import SelectBodyCell from "../selection/SelectBodyCell";

const GridBodyRow: FC<GridBodyRowProps> = (props) => {
  const {
    id,
    displayRowIndex,
    displayRowArrayIndex,
    augFormattedRow,
    cols,
    focusCoords,
    cellVariant,
    cellFocusVariant,
    className,
    gridId,
    selectionInfo,
  } = props;

  const showSelectCol =
    selectionInfo?.selectMode === "column" ||
    selectionInfo?.selectMode === "both";

  function getSelectCellContent(
    displayRowIndex: number,
    displayRowArrayIndex: number,
    row: FormattedRow,
  ) {
    if (!showSelectCol) {
      return null;
    }

    const {
      selectionCellVariant,
      selectionCellFocusVariant,
      selectMode,
      toggleHandler,
      rowIsSelected,
      selectType,
    } = selectionInfo;

    const isFocused =
      focusCoords.ariaColIndex === 1 &&
      focusCoords.displayRowIndex === displayRowIndex;

    const cellVariantVal =
      selectionCellVariant && selectionCellVariant(row, displayRowArrayIndex);
    const cellFocusVariantVal =
      selectionCellFocusVariant &&
      selectionCellFocusVariant(row, displayRowArrayIndex);
    const ariaRowIndex = row.prePaginationIndex + 2;

    return (
      <SelectBodyCell
        handleSelect={selectMode === "column" ? toggleHandler : undefined}
        isSelected={rowIsSelected}
        selectType={selectType}
        radioGroup={gridId}
        tabIndex={isFocused ? 0 : -1}
        className={classNames(
          "rbdg-grid-cell",
          cellVariantVal && `${CSS_PREFIX}-${cellVariantVal}`,
          cellFocusVariantVal && `focus-ring-${cellFocusVariantVal}`,
          {
            "z-2": isFocused,
            "rbdg-focusable-cell": isFocused,
            "rbdg-grid-active": rowIsSelected,
          },
        )}
        label={`Select row ${ariaRowIndex}`}
      />
    );
  }

  const onKeyDown: KeyboardEventHandler<HTMLDivElement> | undefined =
    selectionInfo
      ? (event) => {
          switch (event.code) {
            case "Space": {
              selectionInfo.toggleHandler();
              break;
            }
            default:
              return;
          }
        }
      : undefined;

  return (
    <div
      role="row"
      key={id}
      display-rowindex={displayRowIndex}
      aria-selected={selectionInfo ? selectionInfo.rowIsSelected : undefined}
      aria-rowindex={props["aria-rowindex"]}
      className={className}
      onClick={
        selectionInfo?.selectMode === "row" ||
        selectionInfo?.selectMode === "both"
          ? selectionInfo.toggleHandler
          : undefined
      }
      onKeyDown={onKeyDown}
    >
      {getSelectCellContent(
        displayRowIndex,
        displayRowArrayIndex,
        augFormattedRow,
      )}
      {augFormattedRow.contents.map((content, index) => {
        const { formattedValue, width } = content;

        const ariaColIndex = index + 1 + (showSelectCol ? 1 : 0);
        const isFocused =
          focusCoords.ariaColIndex === ariaColIndex &&
          focusCoords.displayRowIndex === displayRowIndex;
        const cellVariantVal =
          cellVariant &&
          cellVariant(content, augFormattedRow, index, displayRowArrayIndex);
        const cellFocusVariantVal =
          cellFocusVariant &&
          cellFocusVariant(
            content,
            augFormattedRow,
            index,
            displayRowArrayIndex,
          );

        return (
          <div
            tabIndex={isFocused ? 0 : -1}
            key={cols[index].name}
            style={getWidthStyles(width || DEFAULT_COL_WIDTH)}
            role="gridcell"
            className={classNames(
              "rbdg-grid-cell",
              cellVariantVal && `${CSS_PREFIX}-${cellVariantVal}`,
              cellFocusVariantVal && `focus-ring-${cellFocusVariantVal}`,
              {
                "z-2": isFocused,
                "rbdg-focusable-cell": isFocused,
                "rbdg-grid-active": selectionInfo?.rowIsSelected,
              },
            )}
            aria-colindex={ariaColIndex}
          >
            {formattedValue}
          </div>
        );
      })}
    </div>
  );
};

export default GridBodyRow;
