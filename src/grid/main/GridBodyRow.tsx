import { EditableValue, GridBodyRowProps } from "./internalTypes";
import {
  FC,
  KeyboardEventHandler,
  MouseEventHandler,
  useCallback,
  useMemo,
} from "react";
import classNames from "classnames";
import { CSS_PREFIX, DEFAULT_COL_WIDTH } from "../../common/constants";
import getWidthStyles from "./getWidthStyles";
import { FormattedRow, RowData } from "../../common";
import SelectBodyCell from "../selection/SelectBodyCell";
import GridBodyCell from "./GridBodyCell";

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
    editCallback,
  } = props;

  const showSelectCol =
    selectionInfo?.selectMode === "column" ||
    selectionInfo?.selectMode === "both";

  const ariaRowIndex = augFormattedRow.prePaginationIndex + 2;
  const selectColInputLabel = `Select row ${ariaRowIndex}`;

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

    const cellHandlersAreEnabled =
      selectMode === "column" ||
      (selectMode === "both" && editCallback !== null);

    return (
      <SelectBodyCell
        cellHandlersAreEnabled={cellHandlersAreEnabled}
        handleSelect={toggleHandler}
        isSelected={rowIsSelected}
        selectType={selectType}
        isSelectedForFocus={isFocused}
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
        label={selectColInputLabel}
        style={
          selectionInfo.selectColWidth === null
            ? undefined
            : getWidthStyles(selectionInfo.selectColWidth)
        }
      />
    );
  }

  const rowData: RowData = useMemo(
    () =>
      augFormattedRow.contents.reduce((prev, curr) => {
        prev[curr.fieldName] = curr.value;
        return prev;
      }, {} as RowData),
    [augFormattedRow.contents],
  );

  const checkboxAwareToggleSelection: (
    target: HTMLElement,
    toggleFunction: () => void,
  ) => void = useCallback(
    (target, toggleFunction) => {
      if (
        target.tagName === "INPUT" &&
        target.getAttribute("aria-label") === selectColInputLabel
      ) {
        return;
      }

      toggleFunction();
    },
    [selectColInputLabel],
  );

  const onClick = useMemo(() => {
    if (!selectionInfo) {
      return undefined;
    }

    if (selectionInfo.selectMode === "column") {
      return undefined;
    }

    // Double-clicking to start editing causes the selection to toggle twice,
    // resulting in a bad user experience.
    // In this case, row selection via the keyboard still works.
    if (editCallback) {
      return undefined;
    }

    return ((event) =>
      checkboxAwareToggleSelection(
        event.target as HTMLElement,
        selectionInfo.toggleHandler,
      )) as MouseEventHandler<HTMLDivElement>;
  }, [checkboxAwareToggleSelection, editCallback, selectionInfo]);

  const onKeyDown = useMemo(() => {
    if (!selectionInfo) {
      return undefined;
    }

    if (selectionInfo.selectMode === "column") {
      return undefined;
    }

    return ((event) => {
      if (event.key !== " ") {
        return;
      }
      checkboxAwareToggleSelection(
        event.target as HTMLElement,
        selectionInfo.toggleHandler,
      );
    }) as KeyboardEventHandler<HTMLDivElement>;
  }, [checkboxAwareToggleSelection, selectionInfo]);

  return (
    <div
      role="row"
      key={id}
      display-rowindex={displayRowIndex}
      aria-selected={selectionInfo ? selectionInfo.rowIsSelected : undefined}
      aria-rowindex={props["aria-rowindex"]}
      className={className}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      {getSelectCellContent(
        displayRowIndex,
        displayRowArrayIndex,
        augFormattedRow,
      )}
      {augFormattedRow.contents.map((content, index) => {
        const { formattedValue, width, fieldName, type, value } = content;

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
        const cellEditCallback:
          | ((editableValue: EditableValue) => void)
          | null = editCallback
          ? (editableValue) => {
              const modifiedRowData: RowData = Object.assign({}, rowData, {
                [fieldName]: editableValue.value,
              });
              editCallback(modifiedRowData);
            }
          : null;

        return (
          <GridBodyCell
            inputId={`${gridId}-${props["aria-rowindex"]}-${ariaColIndex}-input`}
            editableValue={{ type, value } as EditableValue}
            editCallback={cellEditCallback}
            formattedValue={formattedValue}
            isFocused={isFocused}
            key={cols[index].name}
            style={getWidthStyles(width || DEFAULT_COL_WIDTH)}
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
            aria-rowindex={props["aria-rowindex"]}
          />
        );
      })}
    </div>
  );
};

export default GridBodyRow;
