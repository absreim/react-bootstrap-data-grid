import { useMemo, useState } from "react";
import { PaginationModel } from "../../pagination/types";
import { AugRowDef, PostPaginationRowDef } from "../../";
import { DEFAULT_MAX_PAGE_BUTTONS, DEFAULT_PAGE_SIZES } from "../../constants";
import { NormalizedPaginationModel } from "../../pagination/internalTypes";

export interface CurrentPageRowsOutput {
  paginatedRows: PostPaginationRowDef[];
  normalizedModel: NormalizedPaginationModel | null;
}

const useCurrentPageRows: (
  sortedRows: AugRowDef[],
  paginationModel: PaginationModel | undefined,
) => CurrentPageRowsOutput = (sortedRows, paginationModel) => {
  const componentSize = paginationModel?.componentSize || "medium";
  const isControlled = paginationModel?.type !== "uncontrolled";
  const [internalPageSizeIndex, setInternalPageSizeIndex] = useState<number>(
    isControlled ? 0 : paginationModel.startingPageSizeIndex || 0,
  );
  const pageSizeIndex = isControlled
    ? paginationModel?.pageSizeIndex || 0
    : internalPageSizeIndex;
  const setPageSizeIndex = isControlled
    ? paginationModel?.setPageSizeIndex
    : setInternalPageSizeIndex;
  const [internalPageNum, setInternalPageNum] = useState<number>(
    isControlled ? 1 : paginationModel.startingCurrentPage || 1,
  );
  const requestedPage = isControlled
    ? paginationModel?.currentPage || 1
    : internalPageNum;
  const setCurrentPage = isControlled
    ? paginationModel?.setCurrentPage
    : setInternalPageNum;
  const maxPageButtons =
    paginationModel?.maxPageButtons || DEFAULT_MAX_PAGE_BUTTONS;

  return useMemo(() => {
    if (paginationModel === undefined) {
      return {
        paginatedRows: sortedRows.map((row, index) => ({
          ...row,
          prePaginationIndex: index,
        })),
        normalizedModel: null,
      };
    }

    const pageSizeOptions =
      paginationModel?.pageSizeOptions || DEFAULT_PAGE_SIZES;
    const pageSize = pageSizeOptions[pageSizeIndex];

    // The requested page can stop existing if the number of rows decreases, such
    // as when a filter is applied. In that case, use the last existing page.
    const numPages = Math.ceil(sortedRows.length / pageSize);
    const currentPage = Math.max(Math.min(requestedPage, numPages), 1);

    const normalizedModel: NormalizedPaginationModel = {
      pageSizeIndex,
      setPageSizeIndex: setPageSizeIndex!,
      currentPage,
      setCurrentPage: setCurrentPage!,
      pageSizeOptions,
      maxPageButtons,
      componentSize,
      pageSelectorAriaLabel: paginationModel?.pageSelectorAriaLabel,
      pageSelectorJustifyContent: paginationModel?.pageSelectorJustifyContent,
      showTextLabel: paginationModel?.showTextLabel,
    };

    const lowerIndex = pageSize * (currentPage - 1);
    const upperIndex = lowerIndex + pageSize;
    const paginatedRows = sortedRows
      .slice(lowerIndex, upperIndex)
      .map((row, index) => ({
        ...row,
        prePaginationIndex: lowerIndex + index,
      }));

    return { paginatedRows, normalizedModel };
  }, [
    paginationModel,
    pageSizeIndex,
    setPageSizeIndex,
    requestedPage,
    setCurrentPage,
    maxPageButtons,
    componentSize,
    sortedRows,
  ]);
};

export default useCurrentPageRows;
