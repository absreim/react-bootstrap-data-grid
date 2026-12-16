import { HTMLAttributes } from "react";
import { CheckboxState } from "../../common/selection/internalTypes";

export type SelectBodyCellProps = {
  handleSelect: () => void;
  isSelected: boolean;
  cellHandlersAreEnabled: boolean;
  selectType: "single" | "multi";
  label: string;
  isSelectedForFocus: boolean;
} & Pick<HTMLAttributes<HTMLDivElement>, "className" | "style">;

export type SelectHeaderCellProps = {
  handleSelectAll: () => void;
  checkboxState: CheckboxState;
  isSelectedForFocus: boolean;
  selectWillDisableInput: boolean;
  enableKeyboardToggling: boolean;
} & Pick<HTMLAttributes<HTMLDivElement>, "className" | "style" >;
