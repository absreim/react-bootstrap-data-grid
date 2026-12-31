import { useCallback, useId, useMemo } from "react";
import { MultiSelectModel, SelectModel } from "../selection/types";
import useControlledSelectModel from "../selection/useControlledSelectModel";
import { SelectionInputModel } from "../../table/selection/SelectionInput";
import isSubset from "../util/isSubset";
import { RowDef, RowId } from "../types";
import {
  MultiExistingSelection,
  SelectionInfo,
} from "../selection/internalTypes";
import { SelectionFns } from "./internalTypes";

const useSelectionFns: (
  selectModel: SelectModel | undefined,
  rows: RowDef[],
) => SelectionFns = (providedSelectModel, rows) => {
  const selectModel = useControlledSelectModel(providedSelectModel, rows);
  const selectionExists = useMemo(() => {
    if (!selectModel) {
      return false;
    }

    if (selectModel.type === "single") {
      return selectModel.selected !== null;
    }

    return (selectModel as MultiSelectModel).selected.length > 0;
  }, [selectModel]);

  const selectAllHandler: () => void = useCallback(() => {
    if (!selectModel) {
      return;
    }

    if (selectionExists && selectModel.type === "single") {
      selectModel.setSelected(null);
      return;
    }

    if (selectionExists && selectModel.type === "multi") {
      selectModel.setSelected([]);
      return;
    }

    if (!selectionExists && selectModel.type === "multi") {
      const allRowIds = rows.map(({ id }) => id);
      selectModel.setSelected(allRowIds);
    }

    // In case of !selectionExists && selectModel.type === "single", do nothing.
  }, [rows, selectModel, selectionExists]);

  const getSelectHandler: (index: RowId) => () => void = (index) => () => {
    if (!selectModel) {
      return;
    }

    if (selectModel.type === "single") {
      selectModel.setSelected(index);
      return;
    }

    selectModel.setSelected(selectModel.selected.concat(index));
  };

  const getDeselectHandler: (index: RowId) => () => void = (index) => () => {
    if (!selectModel) {
      return;
    }

    if (selectModel.type === "single") {
      selectModel.setSelected(null);
      return;
    }

    selectModel.setSelected(
      selectModel.selected.filter((num) => num !== index),
    );
  };

  // used to group radio buttons for selection
  const gridId = useId();
  const getSelectInputModel: (
    id: RowId,
    selectModel: SelectModel,
  ) => SelectionInputModel = (id, selectModel) => {
    if (selectModel.type === "single") {
      return {
        type: "radio",
        name:
          (selectModel.stateType !== "uncontrolled" && selectModel.groupName) ||
          gridId,
      };
    }

    return {
      type: "checkbox",
      deselectCallback: getDeselectHandler(id),
    };
  };

  const selectedSet = useMemo(() => {
    const set = new Set<RowId>();
    if (selectModel && selectModel.type === "multi") {
      selectModel.selected.forEach((value) => set.add(value));
    }
    if (
      selectModel &&
      selectModel.type === "single" &&
      selectModel.selected !== null
    ) {
      set.add(selectModel.selected);
    }

    return set;
  }, [selectModel]);

  const rowsAreSelectable = selectModel && selectModel.mode !== "column";

  const selectionInfo: SelectionInfo | null = useMemo(() => {
    if (!selectModel) {
      return null;
    }

    if (selectModel.type === "single") {
      return {
        selectType: "single",
        existingSelection: selectionExists,
      };
    }

    const getMultiExistingSelection: (
      selectionExists: boolean,
      rows: RowDef[],
    ) => MultiExistingSelection = (selectionExists, rows) => {
      const rowIds = rows.map(({ id }) => id);

      // Note that isFullSelection is true if there are no rows at all. In that
      // case, the return value of this function should be "none", not "full".
      const isFullSelection = isSubset(rowIds, selectModel.selected!);

      if (!selectionExists) {
        return "none";
      }

      if (isFullSelection) {
        return "full";
      }

      return "partial";
    };

    return {
      selectType: "multi",
      existingSelection: getMultiExistingSelection(selectionExists, rows),
    };
  }, [selectModel, selectionExists, rows]);

  // Like getRowSelectHandler, but also works when the mode is `"column"`.
  // Useful if column selection is enforced externally.
  const getToggleHandler: (rowId: RowId) => () => void = (rowId) => () => {
    if (selectedSet.has(rowId)) {
      getDeselectHandler(rowId)();
      return;
    }

    getSelectHandler(rowId)();
  };

  const getRowSelectHandler: (rowId: RowId) => () => void = (rowId) => () => {
    if (!rowsAreSelectable) {
      return;
    }

    getToggleHandler(rowId)();
  };

  const getAriaSelectedValue: (id: RowId) => "true" | "false" | undefined = (
    id,
  ) => {
    if (!selectModel) {
      return undefined;
    }

    return String(selectedSet.has(id)) as "true" | "false";
  };

  return {
    selectedSet,
    rowsAreSelectable,
    selectionInfo,
    selectAllHandler,
    getSelectHandler,
    getSelectInputModel,
    getAriaSelectedValue,
    getRowSelectHandler,
    getToggleHandler,
  };
};

export default useSelectionFns;
