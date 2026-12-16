"use client";

import {
  cols,
  generateBasicTestRows,
} from "../../../test-tools/basic-test-data";
import { FC, useMemo, useState } from "react";
import Grid, { BodyRowVariantFn, SortModel } from "../../../grid";
import Form from "react-bootstrap/Form";
import useSelectOptions from "../../../test-tools/useSelectOptions";

const testRows = generateBasicTestRows(25);

const headerSelectionCellVariant = "success";
const headerSelectionCellFocusVariant = "warning";
const bodySelectionCellVariant: BodyRowVariantFn = (row, displayIndex) => {
  if ((row.contents[0].value as string).includes("1st")) {
    return "danger";
  }

  if (displayIndex % 2 === 0) {
    return "success";
  }

  return null;
};
const bodySelectionCellFocusVariant: BodyRowVariantFn = (row, displayIndex) => {
  if ((row.contents[0].value as string).includes("1st")) {
    return "warning";
  }

  if (displayIndex % 2 === 0) {
    return "secondary";
  }

  return null;
};

const TestHarness: FC = () => {
  const [sortable, setSortable] = useState(false);
  const [customWidth, setCustomWidth] = useState(false);

  const modifiedCols = useMemo(() => {
    if (!sortable) {
      return cols;
    }

    return cols.map((col) => ({
      ...col,
      sortable: col.name === "strCol" || col.name === "date",
    }));
  }, [sortable]);
  const sortModel: SortModel | undefined = useMemo(() => {
    if (!sortable) {
      return undefined;
    }

    return { type: "uncontrolled", initialSortColDef: null };
  }, [sortable]);

  const { selectModel, allowMultiSwitch, selectionModeGroup } =
    useSelectOptions();
  const customizedSelectModel = useMemo(() => {
    if (customWidth) {
      return {
        ...selectModel,
        selectColWidth: 100,
      };
    }

    return selectModel;
  }, [customWidth, selectModel]);

  return (
    <>
      <Form>
        {allowMultiSwitch}
        <Form.Check
          type="switch"
          id="sortableToggle"
          label="Allow Sorting"
          checked={sortable}
          onChange={({ target }) => setSortable(target.checked)}
        />
        <Form.Check
          type="switch"
          id="customWidthToggle"
          label="Custom Select Col Width"
          checked={customWidth}
          onChange={({ target }) => setCustomWidth(target.checked)}
        />
        {selectionModeGroup}
      </Form>
      <Grid
        rows={testRows}
        cols={modifiedCols}
        selectModel={customizedSelectModel}
        pagination={{
          type: "uncontrolled",
          pageSizeOptions: [5, 10],
        }}
        sortModel={sortModel}
        variant="info"
        bodySelectionCellVariant={bodySelectionCellVariant}
        bodySelectionCellFocusVariant={bodySelectionCellFocusVariant}
        headerSelectionCellVariant={headerSelectionCellVariant}
        headerSelectionCellFocusVariant={headerSelectionCellFocusVariant}
      />
    </>
  );
};

export default TestHarness;
