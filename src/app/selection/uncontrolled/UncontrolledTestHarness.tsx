"use client";

import { FC, useState } from "react";
import Form from "react-bootstrap/Form";
import Table, { RowId, SelectModel, TableProps } from "../../../table";
import TablePro from "../../../table-pro";
import Grid from "../../../grid";
import {
  cols,
  generateBasicTestRows,
} from "../../../test-tools/basic-test-data";

// The ids differ from the row indices to verify that the former are used.
const allRows = generateBasicTestRows(8).map((row, index) => ({
  ...row,
  id: `row-${index + 1}`,
}));

export interface UncontrolledTestHarnessProps {
  component: "table" | "tablePro" | "grid";
}

const UncontrolledTestHarness: FC<UncontrolledTestHarnessProps> = ({
  component,
}) => {
  const [multi, setMulti] = useState(false);
  const [controlled, setControlled] = useState(false);
  const [preselect, setPreselect] = useState(false);
  const [fewerRows, setFewerRows] = useState(false);
  const [singleSelected, setSingleSelected] = useState<RowId | null>(null);
  const [multiSelected, setMultiSelected] = useState<RowId[]>([]);

  const getSelectModel: () => SelectModel = () => {
    if (controlled) {
      return multi
        ? {
            mode: "both",
            type: "multi",
            stateType: "controlled",
            selected: multiSelected,
            setSelected: setMultiSelected,
          }
        : {
            mode: "both",
            type: "single",
            stateType: "controlled",
            selected: singleSelected,
            setSelected: setSingleSelected,
          };
    }

    return multi
      ? {
          mode: "both",
          type: "multi",
          stateType: "uncontrolled",
          initialSelected: preselect ? ["row-2", "row-7"] : undefined,
        }
      : {
          mode: "both",
          type: "single",
          stateType: "uncontrolled",
          initialSelected: preselect ? "row-2" : undefined,
        };
  };

  const props: Pick<
    TableProps,
    | "rows"
    | "cols"
    | "selectModel"
    | "pagination"
    | "filterModel"
    | "sortModel"
    | "allowExport"
  > = {
    rows: fewerRows ? allRows.slice(0, 6) : allRows,
    cols: cols.map((col) => ({ ...col, sortable: true })),
    selectModel: getSelectModel(),
    pagination: { type: "uncontrolled", pageSizeOptions: [5] },
    filterModel: { type: "uncontrolled" },
    sortModel: { type: "uncontrolled", initialSortColDef: null },
    allowExport: true,
  };

  // Initial selections only take effect when the component is mounted.
  const key = [multi, controlled, preselect].join();

  return (
    <>
      <Form>
        <Form.Check
          type="switch"
          id="allowMultiToggle"
          label="Allow Multi Select"
          checked={multi}
          onChange={({ target }) => setMulti(target.checked)}
        />
        <Form.Check
          type="switch"
          id="controlledToggle"
          label="Use Controlled Selection"
          checked={controlled}
          onChange={({ target }) => setControlled(target.checked)}
        />
        <Form.Check
          type="switch"
          id="preselectToggle"
          label="Use Initial Selection"
          checked={preselect}
          onChange={({ target }) => setPreselect(target.checked)}
        />
        <Form.Check
          type="switch"
          id="fewerRowsToggle"
          label="Use Fewer Rows"
          checked={fewerRows}
          onChange={({ target }) => setFewerRows(target.checked)}
        />
      </Form>
      {component === "table" && <Table key={key} {...props} />}
      {component === "tablePro" && <TablePro key={key} {...props} />}
      {component === "grid" && <Grid key={key} {...props} width="parent" />}
    </>
  );
};

export default UncontrolledTestHarness;
