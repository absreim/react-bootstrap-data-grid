import { Size } from "./types";

const getTextSizeClass: (componentSize: Size) => string | undefined = (
  componentSize,
) => {
  switch (componentSize) {
    case "small":
      return "rbdg-input-label-sm";
    case "large":
      return "rbdg-input-label-lg";
    default:
      return undefined;
  }
};

export default getTextSizeClass;
