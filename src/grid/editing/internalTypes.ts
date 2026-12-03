import { HTMLAttributes } from "react";

export interface StringValue {
  type: "string";
  value: string;
}

export interface NumberValue {
  type: "number";
  value: number;
}

export interface DateValue {
  type: "date";
  value: Date;
}

export type DatetimeValue = {
  type: "datetime";
  value: Date;
};

export type EditableValue =
  | StringValue
  | NumberValue
  | DateValue
  | DatetimeValue;

export type EditableCellProps<V extends EditableValue> = {
  editableValue: V;
  editCallback: (value: V) => void;
  isEditing: boolean;
  formattedValue: string;
  startEditCallback: () => void;
} & Pick<
  HTMLAttributes<HTMLDivElement>,
  "style" | "className" | "tabIndex" | "aria-colindex"
>;
