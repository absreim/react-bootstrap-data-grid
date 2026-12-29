import { FC } from "react";
import PageSizeSelector from "./PageSizeSelector";
import PageSelector from "./PageSelector";
import { NormalizedPaginationModel } from "./internalTypes";

export interface PaginationProps {
  normalizedModel: NormalizedPaginationModel;
  prePagingNumRows: number;
  sizeSelectAfterPageSelect?: boolean;
}

const Pagination: FC<PaginationProps> = ({
  normalizedModel,
  prePagingNumRows,
  sizeSelectAfterPageSelect,
}) => {
  const {
    pageSizeOptions,
    pageSizeIndex,
    currentPage,
    setCurrentPage,
    setPageSizeIndex,
    componentSize,
    maxPageButtons,
    pageSelectorAriaLabel,
    pageSelectorJustifyContent,
    showTextLabel,
  } = normalizedModel;

  const numPages = Math.ceil(prePagingNumRows / pageSizeOptions[pageSizeIndex]);

  const pageIndexAwarePageSizeSetter: (pageSizeIndex: number) => void = (
    newPageSizeIndex,
  ) => {
    const newPageSize = pageSizeOptions[newPageSizeIndex];
    const maxPages = Math.max(Math.ceil(prePagingNumRows / newPageSize), 1);
    setPageSizeIndex(newPageSizeIndex);

    // The new page size can cause the current page number to be out of bounds.
    // In that case, set the page num to the maximum possible with new page
    // size.
    if (currentPage > maxPages) {
      setCurrentPage(maxPages);
    }
  };

  const pageSizeSelect = (
    <PageSizeSelector
      componentSize={componentSize}
      pageSizeOptions={pageSizeOptions}
      pageSizeIndex={pageSizeIndex}
      handleSetPageSize={pageIndexAwarePageSizeSetter}
      showTextLabel={!!showTextLabel}
    />
  );
  const pageSelect = (
    <PageSelector
      numPages={numPages}
      pageNum={currentPage}
      numButtons={maxPageButtons}
      setPageNum={setCurrentPage}
      size={componentSize}
      ariaLabel={pageSelectorAriaLabel}
      alignment={pageSelectorJustifyContent}
    />
  );

  return sizeSelectAfterPageSelect ? (
    <>
      {pageSelect}
      {pageSizeSelect}
    </>
  ) : (
    <>
      {pageSizeSelect}
      {pageSelect}
    </>
  );
};

export default Pagination;
