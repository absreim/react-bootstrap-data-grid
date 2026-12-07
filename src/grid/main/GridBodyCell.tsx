import {
  ColDataTypeStrings,
  dateToDatetimeInputStr,
  dateToInputStr,
} from "../../common";
import {
  KeyboardEventHandler,
  MouseEventHandler,
  ReactNode,
  useState,
} from "react";
import { GridBodyCellProps, EditableValue } from "./internalTypes";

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

// TODO: fix known issues
// - For both double-clicking and pressing Enter to start editing, focus remains on the cell rather than the newly created input element
// - Typing text with a Spacebar causes row selection to go off
// - Input elements cause rows to increase in height. Investigate this behavior, decide on a design, and implement it.
const GridBodyCell = <V extends EditableValue>(props: GridBodyCellProps<V>) => {
  const {
    editableValue,
    editCallback,
    formattedValue,
    tabIndex,
    className,
    style,
  } = props;
  const [isEditing, setIsEditing] = useState(false);

  const onDoubleClick: MouseEventHandler<HTMLDivElement> = () => {
    if (isEditing) {
      return;
    }

    setIsEditing(true);
  };

  const onCellKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (isEditing) {
      return;
    }

    switch (event.code) {
      case "Enter": {
        setIsEditing(true);
        return;
      }
      default: {
        return;
      }
    }
  };

  const onInputKeyDown: KeyboardEventHandler<HTMLInputElement> | undefined =
    editCallback
      ? (event) => {
          switch (event.code) {
            case "Enter": {
              editCallback(
                strToEditableValue(
                  event.currentTarget.value,
                  editableValue.type,
                ) as V,
              );
              setIsEditing(false);
              return;
            }
            case "Escape": {
              setIsEditing(false);
              return;
            }
            default: {
              return;
            }
          }
        }
      : undefined;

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
      onDoubleClick={onDoubleClick}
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

export default GridBodyCell;
