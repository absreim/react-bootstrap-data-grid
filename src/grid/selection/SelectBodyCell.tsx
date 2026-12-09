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
        };

  return (
    <div
      role="gridcell"
      className={className}
      tabIndex={tabIndex}
      onClick={(event) => {
        if (handleSelect) {
          handleSelect();
        }
      }}
      onKeyDown={onKeyDown}
      aria-colindex={1}
    >
      <input
        tabIndex={-1}
        className="form-check-input"
        type={selectType === "multi" ? "checkbox" : "radio"}
        onChange={() => {}}
        checked={isSelected}
        onClick={() => {console.log("clicked")}}
        radioGroup={radioGroup}
        aria-label={label}
      />
    </div>
  );
};

// TODO: fix bugs
// - clicking on the input causes the input to be focused and arrow keys do not cause focus to shift to adjacent cells
// - under some circumstances, using space bar to toggle the input causes the toggle behavior to malfunction
// A potential solution is to make the input presentational only and unfocusable
// It may also be possible to allow the input to remain as a focusable element
//
// Findings: it turns out that if a radio button is already checked, pressing space bar when the radio is focused
// does not trigger the click handler

export default SelectBodyCell;
