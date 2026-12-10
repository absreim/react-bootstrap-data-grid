import {
  KeyboardEventHandler,
  PointerEventHandler,
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { FocusCoordinates } from "./internalTypes";

const startingCoordinates: FocusCoordinates = {
  ariaColIndex: 1,
  displayRowIndex: 1,
};

export interface GridFocusOutput {
  effectiveCoords: FocusCoordinates;
  gridClickHandler: PointerEventHandler<HTMLDivElement>;
  gridKeydownHandler: KeyboardEventHandler<HTMLDivElement>;
}

// TODO: make selection inputs visual only and prevent this hook from
// focusing on them, instead focusing on the enclosing cell
const useGridFocus: (
  gridRef: RefObject<HTMLDivElement | null>,
  numRows: number, // Number that includes the header row
  numCols: number,
  sortableColIndices: number[], // 1-based ARIA col index
) => GridFocusOutput = (gridRef, numRows, numCols, sortableColIndices) => {
  const [coords, setCoords] = useState<FocusCoordinates>(startingCoordinates);

  // Even though row and col count can be gotten from attributes, it needs to
  // be a prop here to update effective coordinates at the appropriate times.
  const effectiveCoords: FocusCoordinates = useMemo(
    () => ({
      ariaColIndex: Math.min(coords.ariaColIndex, numCols),
      displayRowIndex: Math.min(coords.displayRowIndex, numRows),
    }),
    [coords.ariaColIndex, coords.displayRowIndex, numCols, numRows],
  );

  const currentCellIsSortableHeader = useMemo(() => {
    if (coords.displayRowIndex !== 1) {
      return false;
    }

    return sortableColIndices.includes(coords.ariaColIndex);
  }, [coords.ariaColIndex, coords.displayRowIndex, sortableColIndices]);

  const gridClickHandler: PointerEventHandler<HTMLDivElement> = useCallback(
    (event) => {
      let cursor = event.target as HTMLElement;
      while (
        cursor !== event.currentTarget &&
        !cursor.hasAttribute("aria-colindex")
      ) {
        cursor = cursor.parentElement!;
      }

      if (!cursor.hasAttribute("aria-colindex")) {
        // This is a legit outcome if the click was registered at a level above
        // grid cells or column headers.
        return;
      }

      const row = cursor.parentElement!;

      setCoords({
        ariaColIndex: Number(cursor.getAttribute("aria-colindex")),
        displayRowIndex: Number(row.getAttribute("display-rowindex")),
      });
    },
    [],
  );

  const gridKeydownHandler: KeyboardEventHandler<HTMLDivElement> = useCallback(
    (event) => {
      switch (event.code) {
        case "ArrowDown": {
          if (effectiveCoords.displayRowIndex !== numRows) {
            setCoords({
              ariaColIndex: effectiveCoords.ariaColIndex,
              displayRowIndex: effectiveCoords.displayRowIndex + 1,
            });
          }
          break;
        }
        case "ArrowUp": {
          if (effectiveCoords.displayRowIndex !== 1) {
            setCoords({
              ariaColIndex: effectiveCoords.ariaColIndex,
              displayRowIndex: effectiveCoords.displayRowIndex - 1,
            });
          }
          break;
        }
        case "ArrowLeft": {
          if (effectiveCoords.ariaColIndex !== 1) {
            setCoords({
              ariaColIndex: effectiveCoords.ariaColIndex - 1,
              displayRowIndex: effectiveCoords.displayRowIndex,
            });
          }
          break;
        }
        case "ArrowRight": {
          if (effectiveCoords.ariaColIndex !== numCols) {
            setCoords({
              ariaColIndex: effectiveCoords.ariaColIndex + 1,
              displayRowIndex: effectiveCoords.displayRowIndex,
            });
          }
          break;
        }
        case "Home": {
          if (event.ctrlKey || event.metaKey) {
            setCoords({
              ariaColIndex: 1,
              displayRowIndex: 1,
            });
            break;
          }

          setCoords({
            ariaColIndex: 1,
            displayRowIndex: effectiveCoords.displayRowIndex,
          });
          break;
        }
        case "End": {
          if (event.ctrlKey || event.metaKey) {
            setCoords({
              ariaColIndex: numCols,
              displayRowIndex: numRows,
            });
            break;
          }

          setCoords({
            ariaColIndex: numCols,
            displayRowIndex: effectiveCoords.displayRowIndex,
          });
          break;
        }
        default: {
          return;
        }
      }

      event.preventDefault();

      // Optionally set the element focus here. Not sure how much differences it
      // makes in terms of performance vs relying on the useEffect hook.
    },
    [
      effectiveCoords.ariaColIndex,
      effectiveCoords.displayRowIndex,
      numCols,
      numRows,
    ],
  );

  useEffect(() => {
    function getElementToFocus() {
      const cellSelector = `:scope > div > div[display-rowindex="${effectiveCoords.displayRowIndex}"] > div[aria-colindex="${effectiveCoords.ariaColIndex}"]`;
      if (currentCellIsSortableHeader) {
        return gridRef.current!.querySelector(
          cellSelector + " .rbdg-grid-header-button",
        )!;
      }

      const cell = gridRef.current!.querySelector(cellSelector)!;

      const input: HTMLInputElement | null = cell.querySelector(":scope > input");
      if (input && !input.disabled) {
        return input!;
      }

      return cell;
    }

    if (!gridRef.current) {
      // Not completely sure when this code can be reached, but it seems like a
      // decent solution to just return. At the worst the user may need to click
      // or do a keypress again during a corner case.
      return;
    }

    if (!gridRef.current.contains(document.activeElement)) {
      return;
    }

    const elToFocus = getElementToFocus();

    if (elToFocus !== document.activeElement) {
      (elToFocus as HTMLElement).focus();
    }
  }, [
    effectiveCoords.ariaColIndex,
    effectiveCoords.displayRowIndex,
    gridRef,
    currentCellIsSortableHeader,
  ]);

  return {
    effectiveCoords,
    gridClickHandler,
    gridKeydownHandler,
  };
};

export default useGridFocus;
