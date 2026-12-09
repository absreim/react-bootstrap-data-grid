"use client";

import {
  generateBasicTestRows,
  cols,
} from "../../../test-tools/basic-test-data";
import { FC, useCallback, useMemo, useState } from "react";
import useSelectOptions from "../../../test-tools/useSelectOptions";
import Form from "react-bootstrap/Form";
import Grid, {
  EditModel,
  RowDef,
  UpdateCallbackGenerator,
} from "../../../grid";

const initRows = generateBasicTestRows(25);

const TestHarness: FC = () => {
  const { selectModel, allowMultiSwitch, selectionModeGroup } =
    useSelectOptions();
  const [rows, setRows] = useState<RowDef[]>(initRows.slice());
  const [allowEditing, setAllowEditing] = useState<boolean>(true);
  const getUpdateCallback: UpdateCallbackGenerator = useCallback(
    (id) => (rowData) => {
      const newRows = rows.slice();
      const index = rows.findIndex((row) => row.id === id);
      if (index === undefined) {
        throw new Error("Unexpectedly unable to find row with id");
      }

      newRows[index] = {
        id,
        data: rowData,
      };
      setRows(newRows);
    },
    [rows],
  );
  const editModel: EditModel = useMemo(
    () => ({
      getUpdateCallback,
    }),
    [getUpdateCallback],
  );

  return (
    <>
      <Form>
        <Form.Check
          type="switch"
          id="allowEditingToggle"
          label="Allow Editing"
          checked={allowEditing}
          onChange={({ target }) => setAllowEditing(target.checked)}
        />
        {allowMultiSwitch}
        {selectionModeGroup}
      </Form>
      <Grid
        rows={rows}
        cols={cols}
        selectModel={selectModel}
        pagination={{
          type: "uncontrolled",
          pageSizeOptions: [5, 10],
        }}
        editModel={allowEditing ? editModel : undefined}
      />
    </>
  );
};

export default TestHarness;
