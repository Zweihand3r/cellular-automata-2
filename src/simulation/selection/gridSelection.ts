export type GridCell = { x: number; y: number };

/** Cell coordinates, bottom-left origin, with exclusive right/top bounds. */
export type GridRect = GridCell & { width: number; height: number };

export type GridStateRegion = {
  bounds: GridRect;
  grid: { columns: number; rows: number };
  /** Exact RGBA state bytes, row zero at the bottom; independent of display settings. */
  data: Uint8Array;
};

export function createGridRect(anchor: GridCell, cell: GridCell): GridRect {
  return {
    x: Math.min(anchor.x, cell.x),
    y: Math.min(anchor.y, cell.y),
    width: Math.abs(cell.x - anchor.x) + 1,
    height: Math.abs(cell.y - anchor.y) + 1,
  };
}

export function intersectGridRect(
  bounds: GridRect,
  columns: number,
  rows: number,
): GridRect | null {
  if (![bounds.x, bounds.y, bounds.width, bounds.height, columns, rows]
    .every(Number.isSafeInteger)
    || bounds.width <= 0 || bounds.height <= 0 || columns <= 0 || rows <= 0) {
    return null;
  }

  const x = Math.max(0, bounds.x);
  const y = Math.max(0, bounds.y);
  const right = Math.min(columns, bounds.x + bounds.width);
  const top = Math.min(rows, bounds.y + bounds.height);

  return right > x && top > y
    ? { x, y, width: right - x, height: top - y }
    : null;
}

export function moveGridRect(
  bounds: GridRect,
  delta: GridCell,
  columns: number,
  rows: number,
): GridRect {
  return {
    ...bounds,
    x: Math.max(0, Math.min(columns - bounds.width, bounds.x + delta.x)),
    y: Math.max(0, Math.min(rows - bounds.height, bounds.y + delta.y)),
  };
}

export function equalGridRects(left: GridRect | null, right: GridRect | null) {
  return left === right || (left !== null && right !== null
    && left.x === right.x && left.y === right.y
    && left.width === right.width && left.height === right.height);
}

/** Resize the screen's bottom-right corner while keeping the top-left fixed. */
export function resizeGridRect(
  bounds: GridRect,
  delta: GridCell,
  columns: number,
): GridRect {
  const top = bounds.y + bounds.height;
  const y = Math.max(0, Math.min(top - 1, bounds.y + delta.y));

  return {
    x: bounds.x,
    y,
    width: Math.max(1, Math.min(columns - bounds.x, bounds.width + delta.x)),
    height: top - y,
  };
}
