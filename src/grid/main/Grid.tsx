"use client";

import {
  ClipboardEventHandler,
  CSSProperties,
  FC,
  ReactNode,
  useCallback,
  useId,
  useMemo,
  useRef,
} from "react";
import useCombinedPipeline from "../../common/pipeline/useCombinedPipeline";
import { GridProps } from "./types";
import useAugFormattedRows from "../../common/pipeline/useAugFormattedRows";
import useColNameToWidth from "../../common/pipeline/useColNameToWidth";
import GridHeader from "./GridHeader";
import GridBody from "./GridBody";
import classNames from "classnames";
import { CSS_PREFIX } from "../../common/constants";
import useGridFocus from "../focus/useGridFocus";
import BottomNavbar from "../../common/bottomNavbar/BottomNavbar";
import getSelectionCounts from "../../common/selection/getSelectionCounts";
import { GridPaginationModel } from "../pagination/types";
import useExportFn from "../../common/export/useExportFn";
import useInterfaces from "../../common/toolbar/useInterfaces";
import ToolbarContainer from "../../common/toolbar/ToolbarContainer";
import { RowId } from "../../common";
import useSelectionFns from "../../common/pipeline/useSelectionFns";
import {
  GridBodySelectionInfo,
  GridHeaderSelectionInfo,
} from "./internalTypes";
import getSelectionCheckboxState from "../../common/selection/getSelectionCheckboxState";

/**
 * The main component for the grid feature of react-bootstrap-data-grid.
 *
 * @public
 */
const Grid: FC<GridProps> = ({
  rows,
  cols,
  sortModel,
  pagination,
  allowExport,
  filterModel,
  width,
  height,
  variant,
  stripes,
  hover,
  borders,
  small,
  divider,
  borderVariant,
  headerCellVariant,
  headerRowVariant,
  bodyCellVariant,
  bodyRowVariant,
  headerCellFocusVariant,
  bodyCellFocusVariant,
  styleOptions,
  selectModel,
  bodySelectionCellVariant,
  bodySelectionCellFocusVariant,
  headerSelectionCellVariant,
  headerSelectionCellFocusVariant,
  editModel,
}) => {
  const {
    displayRows,
    filterState,
    normalizedTableFilterModel,
    filteredRows,
    sortedRowsOutput,
    currentPageRowsOutput: { paginatedRows, normalizedModel },
  } = useCombinedPipeline({
    rows,
    cols,
    sortModel,
    pagination,
    filterModel,
  });
  const colNameToWidth = useColNameToWidth(cols);
  const augFormattedRows = useAugFormattedRows(colNameToWidth, displayRows);
  function getWidthProperty(width: GridProps["width"]): CSSProperties["width"] {
    if (width === "parent") {
      return "100%";
    }

    if (typeof width === "number") {
      return width;
    }

    return "max-content";
  }
  const widthProperty = getWidthProperty(width);

  function getHeightProperties(height: GridProps["height"]): {
    containerDiv: CSSProperties["height"];
    mainDiv: CSSProperties["height"];
  } {
    if (height === "parent") {
      return {
        containerDiv: "100%",
        mainDiv: "100%",
      };
    }
    if (typeof height === "number") {
      return {
        containerDiv: undefined,
        mainDiv: height,
      };
    }

    return {
      containerDiv: undefined,
      mainDiv: undefined,
    };
  }
  const heightProperties = getHeightProperties(height);

  const vertScrollable = height !== undefined && height !== "auto";
  const gridRef = useRef<HTMLDivElement>(null);
  const ariaColIndexOffset = selectModel && selectModel.mode !== "row" ? 1 : 0;
  const sortableColIndices = sortModel
    ? cols
        .map((_, index) => index + 1)
        .filter((ariaColIndex) => cols[ariaColIndex - 1].sortable)
        .map((ariaColIndex) => ariaColIndex + ariaColIndexOffset)
    : [];
  const { effectiveCoords, gridClickHandler, gridKeydownHandler } =
    useGridFocus(
      gridRef,
      displayRows.length + 1,
      cols.length + ariaColIndexOffset,
      sortableColIndices,
    );

  const onCopy: ClipboardEventHandler<HTMLDivElement> = useCallback((event) => {
    if (!gridRef.current?.contains(document.activeElement)) {
      return;
    }

    const selection = document.getSelection();
    if (!selection || !selection.isCollapsed) {
      return;
    }

    event.preventDefault();
    event.clipboardData.setData(
      "text/plain",
      selection.focusNode!.textContent!,
    );
  }, []);

  const { getToggleHandler, selectedSet, selectAllHandler, selectionInfo } =
    useSelectionFns(selectModel, rows);
  const getRowIsSelected: (id: RowId) => boolean = useCallback(
    (id: RowId) => selectedSet.has(id),
    [selectedSet],
  );
  const headerSelectionInfo: GridHeaderSelectionInfo | null = useMemo(() => {
    if (!selectModel) {
      return null;
    }

    return {
      type: selectModel.type,
      mode: selectModel.mode,
      selectAllHandler,
      selectCheckboxState: getSelectionCheckboxState(
        selectionInfo!,
        rows.length === 0,
      ),
      selectColWidth:
        selectModel.selectColWidth === undefined
          ? null
          : selectModel.selectColWidth,
    };
  }, [rows.length, selectAllHandler, selectModel, selectionInfo]);
  const bodySelectionInfo: GridBodySelectionInfo | null = useMemo(() => {
    if (!selectModel) {
      return null;
    }

    return {
      type: selectModel.type,
      mode: selectModel.mode,
      getRowIsSelected,
      getToggleHandler,
      selectColWidth:
        selectModel.selectColWidth === undefined
          ? null
          : selectModel.selectColWidth,
    };
  }, [getRowIsSelected, getToggleHandler, selectModel]);
  const gridId = useId();

  const mainGridComponent = (
    <div
      onCopy={onCopy}
      onClick={gridClickHandler}
      onKeyDown={gridKeydownHandler}
      ref={gridRef}
      style={{
        width: widthProperty,
        height: heightProperties.mainDiv,
      }}
      className={classNames(
        {
          "overflow-x-auto": width !== undefined && width !== "auto",
          "overflow-y-auto": vertScrollable,
          "rbdg-grid-striped": stripes === "rows",
          "rbdg-grid-striped-columns": stripes === "columns",
          "rbdg-grid-hover": !!hover,
          "rbdg-grid-bordered": borders === "full",
          "rbdg-grid-borderless": borders === "none",
          "rbdg-grid-sm": !!small,
          "rbdg-grid-group-divider": !!divider,
        },
        "rbdg-grid",
        variant && `${CSS_PREFIX}-${variant}`,
        borderVariant && `border-${borderVariant}`,
      )}
      role="grid"
      aria-colcount={cols.length}
      aria-rowcount={filteredRows.length + 1}
      data-testid="rbdg-grid"
    >
      <GridHeader
        cols={cols}
        rowVariant={headerRowVariant}
        cellVariant={headerCellVariant}
        vertScrollable={vertScrollable}
        focusColIndex={
          effectiveCoords.displayRowIndex === 1
            ? effectiveCoords.ariaColIndex
            : null
        }
        cellFocusVariant={headerCellFocusVariant}
        sortInfo={sortedRowsOutput}
        selectionInfo={headerSelectionInfo}
        selectionCellVariant={headerSelectionCellVariant}
        selectionCellFocusVariant={headerSelectionCellFocusVariant}
      />
      <GridBody
        focusCoords={effectiveCoords}
        augFormattedRows={augFormattedRows}
        cols={cols}
        rowVariant={bodyRowVariant}
        cellVariant={bodyCellVariant}
        cellFocusVariant={bodyCellFocusVariant}
        selectionInfo={bodySelectionInfo}
        gridId={gridId}
        selectionCellVariant={bodySelectionCellVariant}
        selectionCellFocusVariant={bodySelectionCellFocusVariant}
        editModel={editModel}
      />
    </div>
  );

  const getBottomNavbar: (paginationModel: GridPaginationModel) => ReactNode = (
    pagination,
  ) => (
    <BottomNavbar
      containerDivClasses={[
        "d-flex",
        "flex-wrap",
        `rbdg-justify-content-${pagination.styleOptions?.horizontalAlignment || "right"}`,
        `gap-${pagination.styleOptions?.paginationComponentSpacing === undefined ? 2 : pagination.styleOptions?.paginationComponentSpacing}`,
      ]}
      paginationModel={normalizedModel!}
      prePagingNumRows={filteredRows.length}
      selectionCounts={
        selectModel && !selectModel.hideSelectionCounter
          ? getSelectionCounts(selectedSet, rows, filteredRows)
          : undefined
      }
      sizeSelectAfterPageSelect={
        pagination.styleOptions?.sizeSelectAfterPageSelect
      }
    />
  );

  const exportFnInfo = useExportFn({
    rows,
    cols,
    filteredRows: filterModel && filteredRows,
    currentPageRows: pagination && paginatedRows,
    selectedSet: selectModel && selectedSet,
  });
  const toolbarInterfaces = useInterfaces({
    exportParams: allowExport ? { exportFnInfo } : undefined,
    filterParams: filterModel
      ? {
          filterState: filterState!,
          setFilterState: normalizedTableFilterModel!.setTableFilterState,
          caption: filterModel.filterTableCaption,
        }
      : undefined,
  });
  const showToolbar = allowExport || filterModel;

  const mainSpacingSetting =
    styleOptions?.mainComponentSpacing ??
    pagination?.styleOptions?.mainComponentSpacing;

  return pagination || showToolbar ? (
    <div
      style={{ width: widthProperty, height: heightProperties.containerDiv }}
      className={classNames(
        "d-flex",
        "flex-column",
        `gap-${mainSpacingSetting === undefined ? 2 : mainSpacingSetting}`,
      )}
      data-testid="rbdg-top-level-grid-container"
    >
      {showToolbar && <ToolbarContainer interfaceGen={toolbarInterfaces} />}
      {pagination ? (
        <>
          {pagination.styleOptions?.aboveMainComponent ? (
            <>
              {getBottomNavbar(pagination)}
              {mainGridComponent}
            </>
          ) : (
            <>
              {mainGridComponent}
              {getBottomNavbar(pagination)}
            </>
          )}
        </>
      ) : (
        <>{mainGridComponent}</>
      )}
    </div>
  ) : (
    <>{mainGridComponent}</>
  );
};

export default Grid;
