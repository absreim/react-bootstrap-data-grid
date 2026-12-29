import { FC } from "react";
import classNames from "classnames";
import { SelectionCounts } from "./internalTypes";

export interface SelectionCounterProps {
  selectionCounts: SelectionCounts;
  className?: string;
}

const SelectionCounter: FC<SelectionCounterProps> = ({
  selectionCounts: { selected, filteredOut },
  className,
}) => (
  <div
    data-testid="rbdg-selection-counter"
    role="status"
    className={classNames("align-self-center", className)}
  >
    {`${selected} ${selected === 1 ? "row" : "rows"} selected`}
    {filteredOut > 0 && ` (${filteredOut} filtered out)`}
  </div>
);

export default SelectionCounter;
