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
    switch (event.code) {
      case "Space": {
        if (event.target !== event.currentTarget) {
          if (selectWillDisableInput) {
            cellRef.current!.focus();
          }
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

  // When unchecking the box via keyboard causes the box to become disabled,
  // the onClick and onChange handlers don't fire. Therefore, it necessary to
  // implement this logic in the keydown handler as well.
  //
  // Possible reason for this behavior is that the keydown handler fires first,
  // disabling the input, which then prevents other event handlers from firing.
  const inputOnClick = () => {
    if (selectWillDisableInput) {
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

export default SelectHeaderCell;
