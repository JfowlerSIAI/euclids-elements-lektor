import { Rich } from "./Rich";

/** In place of an exploration, while the figure has a magnitude of no size. */
export function Vanished() {
  return (
    <div className="wg-status" role="status">
      <Rich md="One of the magnitudes has shrunk to nothing, and so has no ratio to the others ([[V.Def.4]]). Drag the figure until each has some size again." />
    </div>
  );
}
