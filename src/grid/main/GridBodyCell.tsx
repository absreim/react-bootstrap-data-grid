import {
  ColDataTypeStrings,
  dateToDatetimeInputStr,
  dateToInputStr,
} from "../../common";
import {
  KeyboardEventHandler,
  MouseEventHandler,
  ReactNode,
  useEffect,
  useRef,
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

const GridBodyCell = <V extends EditableValue>(props: GridBodyCellProps<V>) => {
  const {
    editableValue,
    editCallback,
    formattedValue,
    className,
    style,
    isFocused,
    inputId,
  } = props;
  const [isEditing, setIsEditing] = useState(false);

  const stopEditing: () => void = () => {
    setIsEditing(false);
    cellRef.current!.focus();
  }

  const onDoubleClick: MouseEventHandler<HTMLDivElement> | undefined =
    editCallback
      ? () => {
          if (isEditing) {
            return;
          }

          setIsEditing(true);
        }
      : undefined;

  const onCellKeyDown: KeyboardEventHandler<HTMLInputElement> | undefined =
    editCallback
      ? (event) => {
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
        }
      : undefined;

  const onInputKeyDown: KeyboardEventHandler<HTMLInputElement> | undefined =
    editCallback
      ? (event) => {
          event.stopPropagation();
          switch (event.code) {
            case "Enter": {
              editCallback(
                strToEditableValue(
                  event.currentTarget.value,
                  editableValue.type,
                ) as V,
              );
              stopEditing();
              return;
            }
            case "Escape": {
              stopEditing();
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
        id={inputId}
        tabIndex={isFocused ? 0 : -1}
        onKeyDown={onInputKeyDown}
        className="form-control"
        type={type}
        defaultValue={defaultValue}
        aria-label={`Row ${props["aria-rowindex"]}, Column ${props["aria-colindex"]}`}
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

  const cellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if ((!cellRef.current!.contains(document.activeElement))) {
      return;
    }

    if (isEditing) {
      const input: HTMLInputElement =
        cellRef.current!.querySelector(":scope > input")!;
      input.focus();
      return;
    }
  }, [isEditing]);

  return (
    <div
      ref={cellRef}
      onDoubleClick={onDoubleClick}
      onKeyDown={onCellKeyDown}
      role="gridcell"
      tabIndex={isFocused && !isEditing ? 0 : -1}
      className={className}
      style={style}
      aria-colindex={props["aria-colindex"]}
    >
      {getCellContents()}
    </div>
  );
};

export default GridBodyCell;
