"use client";

import { FC, useState } from "react";
import Form from "react-bootstrap/Form";
import Table, { PaginationModel, TableProps } from "../../../table";
import TablePro from "../../../table-pro";
import Grid from "../../../grid";
import {
  cols,
  generateBasicTestRows,
} from "../../../test-tools/basic-test-data";
import useSelectOptions from "../../../test-tools/useSelectOptions";

// Both sets of rows use ids that differ from the row indices to verify that
// selection is based on the former. The numeric ids partially overlap with the
// indices.
const baseRows = generateBasicTestRows(25);
const stringIdRows = baseRows.map((row, index) => ({
  ...row,
  id: `row-${index}`,
}));
const numericIdRows = baseRows.map((row, index) => ({
  ...row,
  id: index + 10,
}));

export interface CounterTestHarnessProps {
  component: "table" | "tablePro" | "grid";
}

const CounterTestHarness: FC<CounterTestHarnessProps> = ({ component }) => {
  const { selectModel, allowMultiSwitch } = useSelectOptions();
  const [numericIds, setNumericIds] = useState(false);
  const [hideCounter, setHideCounter] = useState(false);
  const [fewerRows, setFewerRows] = useState(false);
  const [controlledPagination, setControlledPagination] = useState(false);
  const [pageSizeIndex, setPageSizeIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const rows = numericIds ? numericIdRows : stringIdRows;
  const pageSizeOptions = [5, 10];
  const pagination: PaginationModel = controlledPagination
    ? {
        type: "controlled",
        pageSizeOptions,
        pageSizeIndex,
        setPageSizeIndex,
        currentPage,
        setCurrentPage,
      }
    : { type: "uncontrolled", pageSizeOptions };
  const props: Pick<
    TableProps,
    "rows" | "cols" | "selectModel" | "pagination" | "filterModel"
  > = {
    rows: fewerRows ? rows.slice(0, 7) : rows,
    cols,
    selectModel: selectModel && {
      ...selectModel,
      hideSelectionCounter: hideCounter,
    },
    pagination,
    filterModel: { type: "uncontrolled" },
  };

  return (
    <>
      <Form>
        {allowMultiSwitch}
        <Form.Check
          type="switch"
          id="numericIdsToggle"
          label="Use Numeric Ids"
          checked={numericIds}
          onChange={({ target }) => setNumericIds(target.checked)}
        />
        <Form.Check
          type="switch"
          id="hideCounterToggle"
          label="Hide Selection Counter"
          checked={hideCounter}
          onChange={({ target }) => setHideCounter(target.checked)}
        />
        <Form.Check
          type="switch"
          id="fewerRowsToggle"
          label="Use Fewer Rows"
          checked={fewerRows}
          onChange={({ target }) => setFewerRows(target.checked)}
        />
        <Form.Check
          type="switch"
          id="controlledPaginationToggle"
          label="Use Controlled Pagination"
          checked={controlledPagination}
          onChange={({ target }) => setControlledPagination(target.checked)}
        />
      </Form>
      {component === "table" && <Table {...props} />}
      {component === "tablePro" && <TablePro {...props} />}
      {component === "grid" && <Grid {...props} width="parent" />}
    </>
  );
};

export default CounterTestHarness;
