import { FC, KeyboardEventHandler, MouseEventHandler } from "react";
import { SelectBodyCellProps } from "./internalTypes";

const SelectBodyCell: FC<SelectBodyCellProps> = ({
  isSelected,
  handleSelect,
  cellHandlersAreEnabled,
  className,
  isSelectedForFocus,
  label,
  style,
}) => {
  const onCellKeyDown: KeyboardEventHandler<HTMLDivElement> | undefined =
    cellHandlersAreEnabled
      ? (event) => {
          if (event.target !== event.currentTarget) {
            return;
          }

          switch (event.key) {
            case " ": {
              handleSelect();
              break;
            }
            default:
              return;
          }
        }
      : undefined;

  const onCellClick: MouseEventHandler<HTMLDivElement> | undefined =
    cellHandlersAreEnabled
      ? (event) => {
          if (event.target !== event.currentTarget) {
            return;
          }

          handleSelect();
        }
      : undefined;

  return (
    <div
      style={style}
      role="gridcell"
      className={className}
      tabIndex={-1}
      onClick={onCellClick}
      onKeyDown={onCellKeyDown}
      aria-colindex={1}
    >
      <input
        tabIndex={isSelectedForFocus ? 0 : -1}
        className="form-check-input"
        type="checkbox"
        onChange={handleSelect}
        checked={isSelected}
        aria-label={label}
      />
    </div>
  );
};

export default SelectBodyCell;
