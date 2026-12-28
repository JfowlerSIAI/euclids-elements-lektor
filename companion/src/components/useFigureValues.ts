import { useEffect, useState } from "react";
import { figureBus, positiveValues } from "../lib/measure";

export interface FigureValues {
  /** The last reading in which every magnitude was positive; null before the first. */
  values: number[] | null;
  /** The figure on screen has a magnitude of no size, so `values` no longer describes it. */
  vanished: boolean;
}

/**
 * Magnitudes read from the figure on screen — expressions in its letters
 * (lib/measure.ts) — and followed as it is dragged.
 */
export function useFigureValues(exprs: readonly string[] | undefined): FigureValues {
  const [state, setState] = useState<FigureValues>({ values: null, vanished: false });
  const key = exprs?.join("|");
  useEffect(() => {
    if (!exprs) return;
    return figureBus.subscribe((f) => {
      if (!f) return; // no figure yet, or one being replaced
      const vs = positiveValues(f, exprs);
      setState((s) => (vs ? { values: vs, vanished: false } : s.vanished ? s : { ...s, vanished: true }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}
