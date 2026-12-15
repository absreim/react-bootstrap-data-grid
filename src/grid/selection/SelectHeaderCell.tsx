import { FC, KeyboardEventHandler, PointerEventHandler, useEffect, useRef } from "react";
import { SelectHeaderCellProps } from "./internalTypes";

const SelectHeaderCell: FC<SelectHeaderCellProps> = ({
  handleSelectAll,
  checkboxState: { indeterminate, checked, disabled, description },
  className,
  isSelectedForFocus,
  selectWillDisableInput,
}) => {
  const cellRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current!.indeterminate = indeterminate;
  }, [indeterminate]);

  const onKeyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
    console.log("pressed")
    switch (event.code) {
      case "Space": {
        if (event.target !== event.currentTarget) {
          return;
        }

        handleSelectAll();
        break;
      }
      default:
        return;
    }
  };

  const onClick: PointerEventHandler<HTMLDivElement> = (event) => {
    if (event.nativeEvent.pointerType === "") {
      return;
    }

    handleSelectAll();
  }

  const inputOnClick = () => {
    console.log("clicked")
    if (selectWillDisableInput) {
      console.log("focusing")
      cellRef.current!.focus();
    }
  }

  return (
    <div
      ref={cellRef}
      role="columnheader"
      className={className}
      tabIndex={isSelectedForFocus && disabled ? 0 : -1}
      onKeyDown={onKeyDown}
      onClick={onClick}
      aria-colindex={1}
    >
      <input
        tabIndex={isSelectedForFocus && !disabled ? 0 : -1}
        className="form-check-input"
        type="checkbox"
        ref={inputRef}
        checked={checked}
        disabled={disabled}
        aria-label={description}
        title={description}
        onChange={inputOnClick}
      />
    </div>
  );
};

// TODO: adjust variant styling to work when focus is on input
// TODO: change all keyboard handlers to use key rather than code
// TODO: find out why onClick and onChange doesn't fire for keyboard inputs
// when select type is "single"

export default SelectHeaderCell;
