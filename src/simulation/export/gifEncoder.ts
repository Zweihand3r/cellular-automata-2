/**
 * Minimal animated GIF89a encoder for selection recordings.
 *
 * Each frame stores only the rectangle that changed since the previous frame,
 * with unchanged pixels inside it marked transparent over the retained frame
 * (disposal "do not dispose"). Every frame gets its own color table: exact when
 * the changed pixels use few enough colors, otherwise a median-cut reduction.
 * The file loops forever.
 *
 * Intentionally self-contained (no imports) so it can be exercised directly.
 */

type Bytes = Uint8Array<ArrayBuffer>;

type FrameRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Palette = {
  /** Packed 0xRRGGBB entries. */
  colors: number[];
  indexOf: (rgb: number) => number;
};

export type GifEncoder = {
  readonly width: number;
  readonly height: number;
  /** Adds a top-down RGBA frame that stays on screen for `delayMs`. */
  addFrame: (rgba: Uint8Array, delayMs: number) => void;
  getByteLength: () => number;
  getFrameCount: () => number;
  /** Total encoded duration, after rounding to GIF centiseconds. */
  getDurationMs: () => number;
  finish: () => Blob;
};

const MAX_DIMENSION = 0xffff;
const MAX_COLORS = 256;
/** Browsers slow frames shorter than 20 ms down to 100 ms. */
const MIN_DELAY_CENTISECONDS = 2;
const MAX_DELAY_CENTISECONDS = 0xffff;
const MAX_LZW_CODE = 4096;
const DISPOSE_KEEP = 1;

export function createGifEncoder(width: number, height: number): GifEncoder {
  if (!Number.isInteger(width) || !Number.isInteger(height)
    || width < 1 || height < 1 || width > MAX_DIMENSION || height > MAX_DIMENSION) {
    throw new Error('The GIF size is not valid.');
  }

  const chunks: Bytes[] = [createHeader(width, height), createLoopExtension()];
  let byteLength = sum(chunks.map((chunk) => chunk.length));
  let previous: Uint32Array | null = null;
  let frameCount = 0;
  let requestedMs = 0;
  let emittedCentiseconds = 0;
  let finished = false;

  const push = (bytes: Bytes) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  return {
    width,
    height,
    addFrame: (rgba, delayMs) => {
      if (finished) throw new Error('The GIF is already finished.');
      if (rgba.length !== width * height * 4) throw new Error('The GIF frame size does not match.');

      const pixels = new Uint32Array(rgba.buffer.slice(rgba.byteOffset, rgba.byteOffset + rgba.byteLength));
      // Spread rounding across frames so the average rate stays exact.
      requestedMs += Math.max(0, delayMs);
      const centiseconds = Math.min(
        MAX_DELAY_CENTISECONDS,
        Math.max(MIN_DELAY_CENTISECONDS, Math.round(requestedMs / 10) - emittedCentiseconds),
      );
      emittedCentiseconds += centiseconds;

      push(encodeFrame(pixels, previous, width, height, centiseconds));
      previous = pixels;
      frameCount += 1;
    },
    getByteLength: () => byteLength,
    getFrameCount: () => frameCount,
    getDurationMs: () => emittedCentiseconds * 10,
    finish: () => {
      if (!finished) {
        push(new Uint8Array([0x3b]));
        finished = true;
      }
      return new Blob(chunks, { type: 'image/gif' });
    },
  };
}

function createHeader(width: number, height: number) {
  const bytes = new ByteWriter();
  bytes.text('GIF89a');
  bytes.uint16(width);
  bytes.uint16(height);
  // No global color table; 8-bit color resolution.
  bytes.byte(0x70);
  bytes.byte(0);
  bytes.byte(0);
  return bytes.toBytes();
}

/** NETSCAPE2.0 application extension: loop forever. */
function createLoopExtension() {
  const bytes = new ByteWriter();
  bytes.byte(0x21);
  bytes.byte(0xff);
  bytes.byte(11);
  bytes.text('NETSCAPE2.0');
  bytes.byte(3);
  bytes.byte(1);
  bytes.uint16(0);
  bytes.byte(0);
  return bytes.toBytes();
}

function encodeFrame(
  pixels: Uint32Array,
  previous: Uint32Array | null,
  width: number,
  height: number,
  delayCentiseconds: number,
) {
  // An unchanged frame still needs one pixel to carry its delay.
  const rect = (previous && findChangedRect(pixels, previous, width, height))
    ?? (previous ? { x: 0, y: 0, width: 1, height: 1 } : { x: 0, y: 0, width, height });
  const isUnchanged = (index: number) => previous !== null && pixels[index] === previous[index];
  let changedCount = 0;

  forEachRectIndex(rect, width, (index) => {
    if (!isUnchanged(index)) changedCount += 1;
  });

  const useTransparency = previous !== null && changedCount < rect.width * rect.height;
  const palette = createPalette(pixels, rect, width, useTransparency ? isUnchanged : null, useTransparency);
  const transparentIndex = palette.colors.length;
  const tableBits = Math.max(1, Math.ceil(Math.log2(palette.colors.length + (useTransparency ? 1 : 0))));
  const indices = new Uint8Array(rect.width * rect.height);
  let position = 0;

  forEachRectIndex(rect, width, (index) => {
    indices[position] = useTransparency && isUnchanged(index)
      ? transparentIndex
      : palette.indexOf(pixels[index] & 0xffffff);
    position += 1;
  });

  const bytes = new ByteWriter();
  // Graphic control extension: keep this frame under the next one.
  bytes.byte(0x21);
  bytes.byte(0xf9);
  bytes.byte(4);
  bytes.byte((DISPOSE_KEEP << 2) | (useTransparency ? 1 : 0));
  bytes.uint16(delayCentiseconds);
  bytes.byte(useTransparency ? transparentIndex : 0);
  bytes.byte(0);
  // Image descriptor with a local color table.
  bytes.byte(0x2c);
  bytes.uint16(rect.x);
  bytes.uint16(rect.y);
  bytes.uint16(rect.width);
  bytes.uint16(rect.height);
  bytes.byte(0x80 | (tableBits - 1));
  for (let entry = 0; entry < 1 << tableBits; entry += 1) {
    const rgb = palette.colors[entry] ?? 0;
    bytes.byte(rgb >> 16 & 0xff);
    bytes.byte(rgb >> 8 & 0xff);
    bytes.byte(rgb & 0xff);
  }

  const minCodeSize = Math.max(2, tableBits);
  bytes.byte(minCodeSize);
  const compressed = lzwEncode(indices, minCodeSize);
  for (let offset = 0; offset < compressed.length; offset += 255) {
    const block = compressed.subarray(offset, offset + 255);
    bytes.byte(block.length);
    bytes.bytes(block);
  }
  bytes.byte(0);
  return bytes.toBytes();
}

function findChangedRect(pixels: Uint32Array, previous: Uint32Array, width: number, height: number) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    for (let x = 0; x < width; x += 1) {
      if (pixels[row + x] !== previous[row + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        maxY = y;
      }
    }
  }

  return maxX < 0 ? null : { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

function forEachRectIndex(rect: FrameRect, width: number, visit: (index: number) => void) {
  for (let y = rect.y; y < rect.y + rect.height; y += 1) {
    const row = y * width;
    for (let x = rect.x; x < rect.x + rect.width; x += 1) visit(row + x);
  }
}

/** RGBA bytes read as little-endian words; the table keys drop alpha. */
function toRgb(pixel: number) {
  return ((pixel & 0xff) << 16) | (pixel & 0xff00) | ((pixel >> 16) & 0xff);
}

function createPalette(
  pixels: Uint32Array,
  rect: FrameRect,
  width: number,
  skip: ((index: number) => boolean) | null,
  reserveTransparent: boolean,
): Palette {
  const limit = MAX_COLORS - (reserveTransparent ? 1 : 0);
  const exact = new Map<number, number>();
  let overflow = false;

  forEachRectIndex(rect, width, (index) => {
    if (overflow || skip?.(index)) return;
    const rgb = toRgb(pixels[index]);
    if (!exact.has(rgb)) {
      if (exact.size === limit) overflow = true;
      else exact.set(rgb, exact.size);
    }
  });

  if (!overflow) {
    return {
      colors: [...exact.keys()],
      indexOf: (pixel) => exact.get(toRgb(pixel)) ?? 0,
    };
  }

  return createReducedPalette(pixels, rect, width, skip, limit);
}

/**
 * Median cut over a 5-bit-per-channel histogram. Each histogram bin belongs to
 * exactly one box, so mapping a pixel is a table lookup rather than a search.
 */
function createReducedPalette(
  pixels: Uint32Array,
  rect: FrameRect,
  width: number,
  skip: ((index: number) => boolean) | null,
  limit: number,
): Palette {
  const binCount = 1 << 15;
  const counts = new Uint32Array(binCount);
  const sums = new Float64Array(binCount * 3);
  const binOf = (rgb: number) => ((rgb >> 19 & 0x1f) << 10) | ((rgb >> 11 & 0x1f) << 5) | (rgb >> 3 & 0x1f);

  forEachRectIndex(rect, width, (index) => {
    if (skip?.(index)) return;
    const rgb = toRgb(pixels[index]);
    const bin = binOf(rgb);
    counts[bin] += 1;
    sums[bin * 3] += rgb >> 16 & 0xff;
    sums[bin * 3 + 1] += rgb >> 8 & 0xff;
    sums[bin * 3 + 2] += rgb & 0xff;
  });

  const occupied: number[] = [];
  for (let bin = 0; bin < binCount; bin += 1) if (counts[bin] > 0) occupied.push(bin);

  const channel = (bin: number, axis: number) => bin >> (10 - axis * 5) & 0x1f;
  // Each box caches its widest channel so choosing the next split is cheap.
  const createBox = (bins: number[]) => {
    let axis = 0;
    let range = 0;
    for (let candidate = 0; candidate < 3; candidate += 1) {
      let min = 31;
      let max = 0;
      for (const bin of bins) {
        const value = channel(bin, candidate);
        if (value < min) min = value;
        if (value > max) max = value;
      }
      if (max - min > range) {
        axis = candidate;
        range = max - min;
      }
    }
    return { bins, axis, range };
  };
  const boxes = [createBox(occupied)];

  while (boxes.length < limit) {
    let widest = -1;
    for (let index = 0; index < boxes.length; index += 1) {
      if (boxes[index].range > 0 && (widest < 0 || boxes[index].range > boxes[widest].range)) widest = index;
    }
    if (widest < 0) break;

    const { bins, axis } = boxes[widest];
    bins.sort((left, right) => channel(left, axis) - channel(right, axis));
    const half = sum(bins.map((bin) => counts[bin])) / 2;
    let running = 0;
    let split = 1;
    for (; split < bins.length - 1; split += 1) {
      running += counts[bins[split - 1]];
      if (running >= half) break;
    }
    boxes.splice(widest, 1, createBox(bins.slice(0, split)), createBox(bins.slice(split)));
  }

  const binToIndex = new Uint16Array(binCount);
  const colors = boxes.map(({ bins }, index) => {
    let total = 0;
    let red = 0;
    let green = 0;
    let blue = 0;
    for (const bin of bins) {
      binToIndex[bin] = index;
      total += counts[bin];
      red += sums[bin * 3];
      green += sums[bin * 3 + 1];
      blue += sums[bin * 3 + 2];
    }
    return (Math.round(red / total) << 16) | (Math.round(green / total) << 8) | Math.round(blue / total);
  });

  return {
    colors,
    indexOf: (pixel) => binToIndex[binOf(toRgb(pixel))],
  };
}

/** GIF LZW: variable 3–12 bit codes, written least-significant bit first. */
function lzwEncode(indices: Uint8Array, minCodeSize: number) {
  const output = new ByteWriter();
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let table = new Map<number, number>();
  let bitBuffer = 0;
  let bitCount = 0;

  const write = (code: number) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      output.byte(bitBuffer & 0xff);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  };

  write(clearCode);
  let prefix = indices[0];

  for (let position = 1; position < indices.length; position += 1) {
    const symbol = indices[position];
    const key = (prefix << 8) | symbol;
    const existing = table.get(key);

    if (existing !== undefined) {
      prefix = existing;
      continue;
    }

    write(prefix);
    if (nextCode === MAX_LZW_CODE) {
      write(clearCode);
      table = new Map();
      codeSize = minCodeSize + 1;
      nextCode = endCode + 1;
    } else {
      if (nextCode >= 1 << codeSize) codeSize += 1;
      table.set(key, nextCode);
      nextCode += 1;
    }
    prefix = symbol;
  }

  write(prefix);
  write(endCode);
  if (bitCount > 0) output.byte(bitBuffer & 0xff);
  return output.toBytes();
}

/** Growable little-endian byte buffer. */
class ByteWriter {
  private buffer = new Uint8Array(1024);
  private length = 0;

  byte(value: number) {
    this.reserve(1);
    this.buffer[this.length] = value;
    this.length += 1;
  }

  uint16(value: number) {
    this.byte(value & 0xff);
    this.byte(value >> 8 & 0xff);
  }

  bytes(values: Uint8Array) {
    this.reserve(values.length);
    this.buffer.set(values, this.length);
    this.length += values.length;
  }

  text(value: string) {
    for (const character of value) this.byte(character.charCodeAt(0));
  }

  toBytes(): Bytes {
    return this.buffer.slice(0, this.length);
  }

  private reserve(extra: number) {
    if (this.length + extra <= this.buffer.length) return;
    let capacity = this.buffer.length * 2;
    while (capacity < this.length + extra) capacity *= 2;
    const next = new Uint8Array(capacity);
    next.set(this.buffer.subarray(0, this.length));
    this.buffer = next;
  }
}

function sum(values: number[]) {
  let total = 0;
  for (const value of values) total += value;
  return total;
}
