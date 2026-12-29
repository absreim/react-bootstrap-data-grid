import { FC } from "react";
import classNames from "classnames";
import Pagination from "../pagination/Pagination";
import getTextSizeClass from "../pagination/getTextSizeClass";
import { NormalizedPaginationModel } from "../pagination/internalTypes";
import SelectionCounter from "../selection/SelectionCounter";
import { SelectionCounts } from "../selection/internalTypes";

export interface BottomNavbarProps {
  paginationModel: NormalizedPaginationModel;
  prePagingNumRows: number;
  selectionCounts?: SelectionCounts; // omit to not show the selection counter
  containerDivClasses?: string[];
  sizeSelectAfterPageSelect?: boolean;
}

/**
 * Lays out the selection counter and the pagination controls, which are
 * otherwise independent of each other.
 */
const BottomNavbar: FC<BottomNavbarProps> = ({
  paginationModel,
  prePagingNumRows,
  selectionCounts,
  containerDivClasses,
  sizeSelectAfterPageSelect,
}) => (
  <div
    data-testid="rdbg-pagination-ui-container"
    className={classNames(
      containerDivClasses || [
        "d-flex",
        "flex-wrap",
        "justify-content-end",
        "gap-2",
        "px-2",
      ],
    )}
  >
    {selectionCounts && (
      <SelectionCounter
        selectionCounts={selectionCounts}
        className={getTextSizeClass(paginationModel.componentSize)}
      />
    )}
    <Pagination
      normalizedModel={paginationModel}
      prePagingNumRows={prePagingNumRows}
      sizeSelectAfterPageSelect={sizeSelectAfterPageSelect}
    />
  </div>
);

export default BottomNavbar;
