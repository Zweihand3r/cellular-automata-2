import type { GridMetrics } from '../engine/engineTypes';
import type { RuleSplitAnalyticCracksSelector } from './ruleSplit';

// CPU copy of the cracks layout's raw distance in
// simulation/shaders/ruleSplitSelector.ts (createCracksDistanceExpression and
// ruleSplitOrganicHash3), for randomizer rolls that must place a seed inside
// a crack. Keep the two in step. Math.fround rounds each step to 32 bits as
// the GPU does; callers still pick cells well inside a crack, so a last-bit
// difference near an edge cannot move them out of it.
const f = Math.fround;

function fract(value: number) {
  return f(value - Math.floor(value));
}

function organicHash3(x: number, y: number, seed: number) {
  let hx = fract(f(f(x * f(0.1031)) + f(seed * f(0.1099))));
  let hy = fract(f(f(y * f(0.103)) + f(seed * f(0.1137))));
  let hz = fract(f(f(x * f(0.0973)) + f(seed * f(0.1379))));
  const dot = f(
    f(f(hx * f(hy + f(33.33))) + f(hy * f(hz + f(33.33))))
    + f(hz * f(hx + f(33.33))),
  );

  hx = f(hx + dot);
  hy = f(hy + dot);
  hz = f(hz + dot);

  return [
    fract(f(f(hx + hy) * hz)),
    fract(f(f(hx + hz) * hy)),
  ] as const;
}

// The crack's inward distance at a cell: thickness minus the gap between the
// two nearest Voronoi features (F2 - F1), so positive inside a crack (Region
// A) and largest along its middle. Cell rows match the simulation texture's.
export function getCracksInwardDistance(
  selector: RuleSplitAnalyticCracksSelector,
  gridMetrics: Pick<GridMetrics, 'columns' | 'rows'>,
  column: number,
  row: number,
) {
  const columns = Math.max(gridMetrics.columns, 1);
  const rows = Math.max(gridMetrics.rows, 1);
  const shorterSide = Math.max(Math.min(columns, rows), 1);
  const aspectX = selector.aspect === 'equal' ? columns / shorterSide : 1;
  const aspectY = selector.aspect === 'equal' ? rows / shorterSide : 1;
  const scale = Math.max(selector.scale, 0.000001);
  const px = f(f(f(f((column + 0.5) / columns) - 0.5) * f(aspectX)) / f(scale));
  const py = f(f(f(f((row + 0.5) / rows) - 0.5) * f(aspectY)) / f(scale));
  const latticeX = Math.floor(px);
  const latticeY = Math.floor(py);
  let nearest = 1000000;
  let second = 1000000;

  for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
    for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
      const cellX = latticeX + offsetX;
      const cellY = latticeY + offsetY;
      const [randomX, randomY] = organicHash3(cellX, cellY, selector.seedValue);
      const featureX = f(0.5 + f(f(randomX - 0.5) * f(selector.irregularity)));
      const featureY = f(0.5 + f(f(randomY - 0.5) * f(selector.irregularity)));
      const deltaX = f(f(cellX + featureX) - px);
      const deltaY = f(f(cellY + featureY) - py);
      const distance = f(f(deltaX * deltaX) + f(deltaY * deltaY));

      if (distance < nearest) {
        second = nearest;
        nearest = distance;
      } else if (distance < second) {
        second = distance;
      }
    }
  }

  return selector.thickness - (Math.sqrt(second) - Math.sqrt(nearest));
}

// The cell nearest the target (fractions of the grid) whose inward distance
// is at least `depth` of the crack's thickness, so it sits near the crack's
// middle; undefined when no crack is that wide.
export function findCrackCell(
  selector: RuleSplitAnalyticCracksSelector,
  gridMetrics: Pick<GridMetrics, 'columns' | 'rows'>,
  target: { x: number; y: number },
  depth: number,
): { column: number; row: number } | undefined {
  const targetColumn = target.x * gridMetrics.columns;
  const targetRow = target.y * gridMetrics.rows;
  const minimum = selector.thickness * depth;
  let best: { column: number; row: number } | undefined;
  let bestDistance = Infinity;

  for (let row = 0; row < gridMetrics.rows; row += 1) {
    for (let column = 0; column < gridMetrics.columns; column += 1) {
      const distance = Math.hypot(column - targetColumn, row - targetRow);

      if (
        distance < bestDistance
        && getCracksInwardDistance(selector, gridMetrics, column, row) >= minimum
      ) {
        best = { column, row };
        bestDistance = distance;
      }
    }
  }

  return best;
}
