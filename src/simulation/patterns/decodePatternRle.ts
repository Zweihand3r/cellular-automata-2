export type DecodedPattern = {
  height: number;
  maxSourceState: number;
  occupiedCellCount: number;
  // Source RLE state indices; stamping must map these to engine R-channel bytes.
  sourceStates: Uint8Array;
  width: number;
};

type PatternCell = {
  sourceState: number;
  x: number;
  y: number;
};

export function decodePatternRle(rle: string): DecodedPattern {
  const cells: PatternCell[] = [];
  let countText = '';
  let height = 1;
  let maxSourceState = 0;
  let terminated = false;
  let width = 0;
  let x = 0;
  let y = 0;

  for (const symbol of rle) {
    if (/\d/.test(symbol)) {
      countText += symbol;
      continue;
    }

    if (/\s/.test(symbol)) {
      continue;
    }

    if (symbol === '!') {
      if (countText.length > 0) {
        throw new Error('Pattern RLE cannot terminate after an unused run count.');
      }

      terminated = true;
      break;
    }

    const count = parseRunCount(countText);
    countText = '';

    if (symbol === '$') {
      width = Math.max(width, x);
      y += count;
      x = 0;
      height = Math.max(height, y + 1);
      continue;
    }

    const sourceState = decodeStateSymbol(symbol);

    if (sourceState === undefined) {
      throw new Error(`Unsupported pattern RLE symbol: ${symbol}`);
    }

    if (sourceState > 0) {
      maxSourceState = Math.max(maxSourceState, sourceState);

      for (let offset = 0; offset < count; offset += 1) {
        cells.push({ sourceState, x: x + offset, y });
      }
    }

    x += count;
    width = Math.max(width, x);
  }

  if (!terminated) {
    throw new Error('Pattern RLE must end with a terminator.');
  }

  const normalizedWidth = Math.max(1, width);
  const normalizedHeight = Math.max(1, height);
  const sourceStates = new Uint8Array(normalizedWidth * normalizedHeight);

  for (const cell of cells) {
    sourceStates[cell.y * normalizedWidth + cell.x] = cell.sourceState;
  }

  return {
    height: normalizedHeight,
    maxSourceState,
    occupiedCellCount: cells.length,
    sourceStates,
    width: normalizedWidth,
  };
}

function parseRunCount(countText: string) {
  if (countText.length === 0) {
    return 1;
  }

  const count = Number(countText);

  if (!Number.isSafeInteger(count) || count < 1) {
    throw new Error(`Invalid pattern RLE run count: ${countText}`);
  }

  return count;
}

function decodeStateSymbol(symbol: string) {
  if (symbol === 'b' || symbol === '.') {
    return 0;
  }

  if (symbol === 'o') {
    return 1;
  }

  if (/^[A-Z]$/.test(symbol)) {
    return symbol.charCodeAt(0) - 64;
  }

  return undefined;
}
