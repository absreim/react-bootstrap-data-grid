import { useMemo, useState } from "react";
import { RowDef, RowId } from "../types";
import { MultiSelectModel, SelectModel, SingleSelectModel } from "./types";

const getInitialSelection: (selectModel: SelectModel | undefined) => RowId[] = (
  selectModel,
) => {
  if (selectModel?.stateType !== "uncontrolled") {
    return [];
  }

  if (selectModel.type === "multi") {
    return selectModel.initialSelected ?? [];
  }

  return selectModel.initialSelected === undefined ||
    selectModel.initialSelected === null
    ? []
    : [selectModel.initialSelected];
};

/**
 * Stores the selection if the select model is uncontrolled. In that case, the
 * return value is an equivalent controlled model that is backed by the internal
 * state. Controlled models are returned as they are.
 *
 * @internal
 */
const useControlledSelectModel: (
  selectModel: SelectModel | undefined,
  rows: RowDef[],
) => SingleSelectModel | MultiSelectModel | undefined = (selectModel, rows) => {
  // Like with other uncontrolled features, changes to the initial selection do
  // not take effect unless the component is remounted.
  const [internalSelected, setInternalSelected] = useState<RowId[]>(() =>
    getInitialSelection(selectModel),
  );

  return useMemo(() => {
    if (selectModel?.stateType !== "uncontrolled") {
      return selectModel;
    }

    // The parent component cannot clean up the selection when it removes rows,
    // so ids without a corresponding row need to be ignored here.
    const rowIds = new Set(rows.map(({ id }) => id));
    const selected = internalSelected.filter((id) => rowIds.has(id));
    const { mode, selectColWidth, hideSelectionCounter } = selectModel;
    const baseModel = { mode, selectColWidth, hideSelectionCounter };

    if (selectModel.type === "multi") {
      return {
        ...baseModel,
        type: "multi",
        selected,
        setSelected: setInternalSelected,
      };
    }

    return {
      ...baseModel,
      type: "single",
      selected: selected.length > 0 ? selected[0] : null,
      setSelected: (id) => setInternalSelected(id === null ? [] : [id]),
    };
  }, [internalSelected, rows, selectModel]);
};

export default useControlledSelectModel;
