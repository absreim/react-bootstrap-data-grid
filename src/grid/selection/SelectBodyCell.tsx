import { FC, KeyboardEventHandler } from "react";
import { SelectBodyCellProps } from "./internalTypes";

const SelectBodyCell: FC<SelectBodyCellProps> = ({
  selectType,
  isSelected,
  handleSelect,
  className,
  tabIndex,
  radioGroup,
  label,
}) => {
  const onKeyDown: KeyboardEventHandler<HTMLDivElement> | undefined =
    handleSelect === undefined
      ? undefined
      : (event) => {
          switch (event.code) {
            case "Space": {
              handleSelect();
              break;
            }
            default:
              return;
          }
        };

  return (
    <div
      role="gridcell"
      className={className}
      tabIndex={tabIndex}
      onClick={handleSelect}
      onKeyDown={onKeyDown}
      aria-colindex={1}
    >
      <input
        tabIndex={-1}
        className="form-check-input"
        type={selectType === "multi" ? "checkbox" : "radio"}
        checked={isSelected}
        radioGroup={radioGroup}
        onChange={handleSelect}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
        readOnly
        aria-label={label}
      />
    </div>
  );
};

// TODO: fix bugs
// - clicking on the input causes the input to be focused and arrow keys do not cause focus to shift to adjacent cells
// - under some circumstances, using space bar to toggle the input causes the toggle behavior to malfunction
// A potential solution is to make the input presentational only and unfocusable

export default SelectBodyCell;
