import { EditableCellProps, EditableValue } from "./internalTypes";
import {
  ColDataTypeStrings,
  dateToDatetimeInputStr,
  dateToInputStr,
} from "../../common";
import { KeyboardEventHandler, ReactNode } from "react";

const strToEditableValue: (
  strValue: string,
  type: ColDataTypeStrings,
) => EditableValue = (strValue, type) => {
  switch (type) {
    case "string": {
      return {
        type: "string",
        value: strValue,
      };
    }
    case "number": {
      return {
        type: "number",
        value: Number(strValue),
      };
    }
    default: {
      // "date" or "datetime"
      return {
        type,
        value: new Date(strValue),
      };
    }
  }
};

const EditableCell = <V extends EditableValue>(props: EditableCellProps<V>) => {
  const {
    editableValue,
    editCallback,
    formattedValue,
    isEditing,
    tabIndex,
    className,
    style,
    startEditCallback,
  } = props;
  const onCellKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (isEditing) {
      return;
    }

    switch (event.code) {
      case "Enter": {
        startEditCallback();
        return;
      }
      default: {
        return;
      }
    }
  };

  const onInputKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    switch (event.code) {
      case "Enter": {
        editCallback(
          strToEditableValue(
            event.currentTarget.value,
            editableValue.type,
          ) as V,
        );
        return;
      }
      default: {
        return;
      }
    }
  };

  const getCellContents = () => {
    if (!isEditing) {
      return formattedValue;
    }

    const getInput: (
      type: string,
      defaultValue: string | number,
    ) => ReactNode = (type, defaultValue) => (
      <input
        onKeyDown={onInputKeyDown}
        className="form-control"
        type={type}
        defaultValue={defaultValue}
      />
    );

    switch (editableValue.type) {
      case "number": {
        return getInput("number", editableValue.value);
      }
      case "date": {
        return getInput("date", dateToInputStr(editableValue.value));
      }
      case "datetime": {
        return getInput(
          "datetime-local",
          dateToDatetimeInputStr(editableValue.value),
        );
      }
      default: {
        // "string"
        return getInput("text", editableValue.value);
      }
    }
  };

  return (
    <div
      onKeyDown={onCellKeyDown}
      role="gridcell"
      tabIndex={tabIndex}
      className={className}
      style={style}
      aria-colindex={props["aria-colindex"]}
    >
      {getCellContents()}
    </div>
  );
};

export default EditableCell;
