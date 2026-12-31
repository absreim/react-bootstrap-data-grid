"use client";

import { FC, ReactNode } from "react";
import SelectAllHeaderCell from "./selection/SelectAllHeaderCell";
import BottomNavbar from "../common/bottomNavbar/BottomNavbar";
import getSelectionCounts from "../common/selection/getSelectionCounts";
import classNames from "classnames";
import useInterfaces from "../common/toolbar/useInterfaces";
import ToolbarContainer from "../common/toolbar/ToolbarContainer";
import useExportFn from "../common/export/useExportFn";
import getWidthStyle from "../common/util/getWidthStyle";
import { BaseTableProps } from "./internalTypes";
import { CombinedPipelineOutput } from "../common/pipeline/useCombinedPipeline/internalTypes";
import { SelectionFns } from "../common/pipeline/internalTypes";

export interface InternalTableProps {
  tableProps: BaseTableProps;
  hooks: {
    selectFns: SelectionFns;
    pipelineOutput: CombinedPipelineOutput;
  };
  slots: {
    colHeaderCells: ReactNode;
    bodyRows: ReactNode;
    prefixHeader?: ReactNode;
  };
  classes?: {
    headerRow?: string[];
  };
}

const InternalTable: FC<InternalTableProps> = ({
  tableProps: {
    rows,
    cols,
    pagination,
    filterModel,
    selectModel,
    editModel,
    caption,
    styleModel,
    displayMode,
    allowExport,
  },
  hooks: { pipelineOutput, selectFns },
  slots: { colHeaderCells, bodyRows, prefixHeader },
  classes,
}) => {
  const {
    normalizedTableFilterModel,
    filteredRows,
    filterState,
    currentPageRowsOutput: { paginatedRows, normalizedModel },
    showSelectCol,
  } = pipelineOutput;

  const { selectedSet, rowsAreSelectable, selectionInfo, selectAllHandler } =
    selectFns;

  const exportFnInfo = useExportFn({
    rows,
    cols,
    filteredRows: filterModel && filteredRows,
    currentPageRows: pagination && paginatedRows,
    selectedSet: selectModel && selectedSet,
  });

  const showToolbar = filterModel || allowExport;
  const toolbarInterfaces = useInterfaces({
    exportParams: allowExport
      ? {
          exportFnInfo,
          styleModel: styleModel?.exportFormStyleModel,
        }
      : undefined,
    filterParams: filterModel
      ? {
          filterState: filterState!,
          setFilterState: normalizedTableFilterModel!.setTableFilterState,
          caption: filterModel.filterTableCaption,
          styleModel: styleModel?.filterInputTableStyleModel,
        }
      : undefined,
  });

  const mainTable = (
    <table
      className={classNames(
        {
          "table-hover": rowsAreSelectable,
          "d-block": displayMode === "block",
        },
        styleModel?.mainTableStyleModel?.table || "table",
      )}
      aria-rowcount={filteredRows.length + 1}
    >
      {caption !== undefined && (
        <caption
          className={classNames(styleModel?.mainTableStyleModel?.caption)}
        >
          {caption}
        </caption>
      )}
      <thead className={classNames(styleModel?.mainTableStyleModel?.thead)}>
        <tr
          aria-rowindex={1}
          className={classNames(
            styleModel?.mainTableStyleModel?.theadTr,
            classes?.headerRow || [],
          )}
        >
          {prefixHeader}
          {showSelectCol && (
            <SelectAllHeaderCell
              style={getWidthStyle(selectModel?.selectColWidth)}
              selectionInfo={selectionInfo!}
              onClick={selectAllHandler}
              totalRows={rows.length}
              customClasses={styleModel?.mainTableStyleModel?.rowSelectColTh}
              colIndexOffset={prefixHeader ? 1 : 0}
            />
          )}
          {colHeaderCells}
          {editModel && (
            <th
              aria-colindex={cols.length + 1 + (showSelectCol ? 1 : 0)}
              className={classNames(styleModel?.mainTableStyleModel?.editColTh)}
              style={getWidthStyle(editModel?.editColWidth)}
            >
              Edit Controls
            </th>
          )}
        </tr>
      </thead>
      <tbody
        className={classNames(
          classNames(styleModel?.mainTableStyleModel?.tbody),
        )}
      >
        {bodyRows}
      </tbody>
    </table>
  );

  return (
    <div
      data-testid="rbdg-top-level-div"
      className={classNames(
        styleModel?.additionalComponentsStyleModel?.topLevelDiv,
      )}
    >
      {showToolbar && (
        <ToolbarContainer
          interfaceGen={toolbarInterfaces}
          styleModel={styleModel?.toolbarStyleModel}
        />
      )}
      <div
        data-testid="rbdg-table-and-pagination-div"
        className={classNames(
          styleModel?.additionalComponentsStyleModel?.tableAndPaginationDiv,
        )}
      >
        <div
          data-testid="rbdg-table-div"
          className={classNames(
            styleModel?.additionalComponentsStyleModel?.tableDiv ||
              "table-responsive",
          )}
        >
          {mainTable}
        </div>
        {normalizedModel && (
          <BottomNavbar
            paginationModel={normalizedModel}
            prePagingNumRows={filteredRows.length}
            selectionCounts={
              selectModel && !selectModel.hideSelectionCounter
                ? getSelectionCounts(selectedSet, rows, filteredRows)
                : undefined
            }
            containerDivClasses={
              styleModel?.additionalComponentsStyleModel?.paginationUiDiv
            }
          />
        )}
      </div>
    </div>
  );
};

export default InternalTable;
