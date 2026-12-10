import { FC, KeyboardEventHandler, MouseEventHandler } from "react";
import { SelectBodyCellProps } from "./internalTypes";

const SelectBodyCell: FC<SelectBodyCellProps> = ({
  selectType,
  isSelected,
  handleSelect,
  cellHandlersAreEnabled,
  className,
  tabIndex,
  label,
}) => {
  const onCellKeyDown: KeyboardEventHandler<HTMLDivElement> | undefined =
    cellHandlersAreEnabled
      ? (event) => {
          if (event.target !== event.currentTarget) {
            return;
          }

          switch (event.code) {
            case "Space": {
              handleSelect();
              break;
            }
            default:
              return;
          }
        } : undefined;

  const onCellClick: MouseEventHandler<HTMLDivElement> | undefined = cellHandlersAreEnabled ? (event) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    handleSelect();
  } : undefined;

  return (
    <div
      role="gridcell"
      className={className}
      tabIndex={tabIndex}
      onClick={onCellClick}
      onKeyDown={onCellKeyDown}
      aria-colindex={1}
    >
      <input
        tabIndex={-1}
        className="form-check-input"
        type="checkbox"
        onChange={handleSelect}
        checked={isSelected}
        aria-label={label}
      />
    </div>
  );
};

// TODO: it turns out that using the keyboard on to select an already checked radio button causes multiple handlers to
// fire, and those handlers undo each other.
// The solution may be to have the handler function set to the state to the same value
// so that they don't interfere with each other.

// Alternatively, we can just change the design to have radio buttons work as expected.

export default SelectBodyCell;
