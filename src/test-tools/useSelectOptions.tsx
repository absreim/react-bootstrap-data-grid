import { useMemo, useState } from "react";
import { RowId, SelectMode, SelectModel } from "../common";
import Form from "react-bootstrap/esm/Form";
import { getRadioGroup, selectModeOptions } from "./interface-options";

const useSelectOptions = () => {
  const [allowMultiSelect, setAllowMultiSelect] = useState(false);
  const [singleSelectedRow, setSingleSelectedRow] = useState<RowId | null>(
    null,
  );
  const [multiSelectedRows, setMultiSelectedRows] = useState<RowId[]>([]);
  const [selectMode, setSelectMode] = useState("both");

  const selectModel: SelectModel = useMemo(
    () =>
      allowMultiSelect
        ? {
            mode: selectMode as SelectMode,
            type: "multi",
            selected: multiSelectedRows,
            setSelected: setMultiSelectedRows,
          }
        : {
            mode: selectMode as SelectMode,
            type: "single",
            selected: singleSelectedRow,
            setSelected: setSingleSelectedRow,
          },
    [allowMultiSelect, multiSelectedRows, selectMode, singleSelectedRow],
  );

  const allowMultiSwitch = (
    <Form.Check
      type="switch"
      id="allowMultiToggle"
      label="Allow Multi Select"
      checked={allowMultiSelect}
      onChange={({ target }) => setAllowMultiSelect(target.checked)}
    />
  );

  const selectionModeGroup = getRadioGroup(
    "Selection Mode",
    selectModeOptions,
    selectMode,
    setSelectMode,
    "setSelectMode",
  );

  return {
    selectModel,
    allowMultiSwitch,
    selectionModeGroup,
  };
};

export default useSelectOptions;
