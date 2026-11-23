/**
 * Chrome's MediaRecorder writes fragmented MP4: an empty `moov` followed by
 * `moof`/`mdat` pairs, with no total duration and no index. Many desktop
 * players cannot seek such files. This rewrites a single-track recording as a
 * standard MP4 (`ftyp`, `moov` with complete sample tables, then one `mdat`).
 * Samples are neither copied nor re-encoded: the result references slices of
 * the recorded Blob in decode order.
 *
 * Intentionally self-contained (no imports) so it can be exercised directly.
 */

type Bytes = Uint8Array<ArrayBuffer>;

type Box = {
  type: string;
  offset: number;
  size: number;
  headerSize: number;
};

type SampleDefaults = {
  duration: number;
  size: number;
  flags: number;
};

type MovieTrack = {
  trackId: number;
  timescale: number;
  codec: string;
  tkhd: Bytes;
  tkhdHeaderSize: number;
  mdhd: Bytes;
  mdhdHeaderSize: number;
  hdlr: Bytes;
  /** `minf` children other than `stbl` (media header, `dinf`). */
  mediaHeaders: Bytes[];
  stsd: Bytes;
  defaults: SampleDefaults;
};

type Chunk = {
  offset: number;
  byteLength: number;
  sampleCount: number;
};

type SampleTable = {
  durations: number[];
  sizes: number[];
  compositionOffsets: number[];
  /** 1-based sample numbers, as `stss` stores them. */
  syncSamples: number[];
  chunks: Chunk[];
};

const MOVIE_TIMESCALE = 1000;
const UINT32_MAX = 0xffffffff;
const SAMPLE_IS_NON_SYNC = 0x10000;

// tfhd and trun flags (ISO/IEC 14496-12).
const TFHD_BASE_DATA_OFFSET = 0x1;
const TFHD_SAMPLE_DESCRIPTION_INDEX = 0x2;
const TFHD_DEFAULT_DURATION = 0x8;
const TFHD_DEFAULT_SIZE = 0x10;
const TFHD_DEFAULT_FLAGS = 0x20;
const TRUN_DATA_OFFSET = 0x1;
const TRUN_FIRST_SAMPLE_FLAGS = 0x4;
const TRUN_SAMPLE_DURATION = 0x100;
const TRUN_SAMPLE_SIZE = 0x200;
const TRUN_SAMPLE_FLAGS = 0x400;
const TRUN_COMPOSITION_OFFSET = 0x800;

export async function remuxFragmentedMp4(input: Blob): Promise<Blob> {
  const topLevel = await readTopLevelBoxes(input);
  const moovBox = topLevel.find((box) => box.type === 'moov');
  const fragments = topLevel.filter((box) => box.type === 'moof');

  if (!moovBox) throw new Error('The recording has no movie header.');
  if (fragments.length === 0) return input;

  const track = parseMovie(await readBytes(input, moovBox.offset, moovBox.size));
  const samples: SampleTable = {
    durations: [],
    sizes: [],
    compositionOffsets: [],
    syncSamples: [],
    chunks: [],
  };

  for (const fragment of fragments) {
    readFragment(await readBytes(input, fragment.offset, fragment.size), fragment.offset, track, samples);
  }

  if (samples.sizes.length === 0) throw new Error('The recording has no video samples.');
  assertChunksInMediaData(samples.chunks, topLevel);
  return writeProgressiveMp4(input, track, samples);
}

async function readBytes(input: Blob, start: number, length: number): Promise<Bytes> {
  return new Uint8Array(await input.slice(start, start + length).arrayBuffer());
}

async function readTopLevelBoxes(input: Blob) {
  const boxes: Box[] = [];
  let offset = 0;

  while (offset + 8 <= input.size) {
    const header = await readBytes(input, offset, Math.min(16, input.size - offset));
    const box = parseBoxHeader(header, 0, input.size - offset);
    boxes.push({ ...box, offset });
    offset += box.size;
  }

  return boxes;
}

/** `available` bounds a box whose size field is 0 ("to the end"). */
function parseBoxHeader(bytes: Bytes, offset: number, available: number): Box {
  const view = toView(bytes);
  const type = readType(bytes, offset + 4);
  let size = view.getUint32(offset);
  let headerSize = 8;

  if (size === 1) {
    size = Number(view.getBigUint64(offset + 8));
    headerSize = 16;
  } else if (size === 0) {
    size = available;
  }

  if (size < headerSize || size > available) {
    throw new Error(`The recording has an invalid ${type} box.`);
  }

  return { type, offset, size, headerSize };
}

function childBoxes(bytes: Bytes, parent: Box) {
  const children: Box[] = [];
  const end = parent.offset + parent.size;
  let offset = parent.offset + parent.headerSize;

  while (offset + 8 <= end) {
    const child = parseBoxHeader(bytes, offset, end - offset);
    children.push(child);
    offset += child.size;
  }

  return children;
}

function requireChild(bytes: Bytes, parent: Box, type: string) {
  const child = childBoxes(bytes, parent).find((box) => box.type === type);
  if (!child) throw new Error(`The recording is missing its ${type} box.`);
  return child;
}

function parseMovie(moov: Bytes): MovieTrack {
  const view = toView(moov);
  const root = parseBoxHeader(moov, 0, moov.length);
  const children = childBoxes(moov, root);
  const traks = children.filter((box) => box.type === 'trak');
  if (traks.length !== 1) throw new Error('Only single-track recordings can be rewritten.');

  const trak = traks[0];
  const tkhd = requireChild(moov, trak, 'tkhd');
  const mdia = requireChild(moov, trak, 'mdia');
  const mdhd = requireChild(moov, mdia, 'mdhd');
  const minf = requireChild(moov, mdia, 'minf');
  const stbl = requireChild(moov, minf, 'stbl');
  const stsd = requireChild(moov, stbl, 'stsd');
  const tkhdPayload = tkhd.offset + tkhd.headerSize;
  const mdhdPayload = mdhd.offset + mdhd.headerSize;
  // Version 1 widens creation/modification times (and duration) to 64 bits.
  const trackId = view.getUint32(tkhdPayload + (moov[tkhdPayload] === 1 ? 20 : 12));
  const timescale = view.getUint32(mdhdPayload + (moov[mdhdPayload] === 1 ? 20 : 12));
  const firstEntry = stsd.offset + stsd.headerSize + 8;
  const mvex = children.find((box) => box.type === 'mvex');
  const trex = mvex && childBoxes(moov, mvex).find((box) => (
    box.type === 'trex' && view.getUint32(box.offset + box.headerSize + 4) === trackId
  ));
  const trexPayload = trex ? trex.offset + trex.headerSize : 0;

  return {
    trackId,
    timescale,
    codec: readType(moov, firstEntry + 4),
    tkhd: copyBox(moov, tkhd),
    tkhdHeaderSize: tkhd.headerSize,
    mdhd: copyBox(moov, mdhd),
    mdhdHeaderSize: mdhd.headerSize,
    hdlr: copyBox(moov, requireChild(moov, mdia, 'hdlr')),
    mediaHeaders: childBoxes(moov, minf)
      .filter((box) => box.type !== 'stbl')
      .map((box) => copyBox(moov, box)),
    stsd: copyBox(moov, stsd),
    defaults: trex
      ? {
        duration: view.getUint32(trexPayload + 12),
        size: view.getUint32(trexPayload + 16),
        flags: view.getUint32(trexPayload + 20),
      }
      : { duration: 0, size: 0, flags: 0 },
  };
}

function readFragment(moof: Bytes, moofOffset: number, track: MovieTrack, samples: SampleTable) {
  const view = toView(moof);
  const root = parseBoxHeader(moof, 0, moof.length);

  for (const traf of childBoxes(moof, root).filter((box) => box.type === 'traf')) {
    const tfhd = requireChild(moof, traf, 'tfhd');
    const tfhdPayload = tfhd.offset + tfhd.headerSize;
    const tfhdFlags = view.getUint32(tfhdPayload) & 0xffffff;
    let cursor = tfhdPayload + 4;

    if (view.getUint32(cursor) !== track.trackId) continue;
    cursor += 4;

    // Without an explicit base, offsets are relative to this moof.
    let base = moofOffset;
    if (tfhdFlags & TFHD_BASE_DATA_OFFSET) {
      base = Number(view.getBigUint64(cursor));
      cursor += 8;
    }
    if (tfhdFlags & TFHD_SAMPLE_DESCRIPTION_INDEX) cursor += 4;

    const defaults = { ...track.defaults };
    if (tfhdFlags & TFHD_DEFAULT_DURATION) {
      defaults.duration = view.getUint32(cursor);
      cursor += 4;
    }
    if (tfhdFlags & TFHD_DEFAULT_SIZE) {
      defaults.size = view.getUint32(cursor);
      cursor += 4;
    }
    if (tfhdFlags & TFHD_DEFAULT_FLAGS) defaults.flags = view.getUint32(cursor);

    let dataOffset = base;

    for (const trun of childBoxes(moof, traf).filter((box) => box.type === 'trun')) {
      const trunPayload = trun.offset + trun.headerSize;
      const version = moof[trunPayload];
      const trunFlags = view.getUint32(trunPayload) & 0xffffff;
      const sampleCount = view.getUint32(trunPayload + 4);
      let position = trunPayload + 8;
      let firstSampleFlags: number | null = null;

      if (trunFlags & TRUN_DATA_OFFSET) {
        dataOffset = base + view.getInt32(position);
        position += 4;
      }
      if (trunFlags & TRUN_FIRST_SAMPLE_FLAGS) {
        firstSampleFlags = view.getUint32(position);
        position += 4;
      }

      const chunkOffset = dataOffset;

      for (let index = 0; index < sampleCount; index += 1) {
        let duration = defaults.duration;
        let size = defaults.size;
        let flags = index === 0 && firstSampleFlags !== null ? firstSampleFlags : defaults.flags;
        let compositionOffset = 0;

        if (trunFlags & TRUN_SAMPLE_DURATION) {
          duration = view.getUint32(position);
          position += 4;
        }
        if (trunFlags & TRUN_SAMPLE_SIZE) {
          size = view.getUint32(position);
          position += 4;
        }
        if (trunFlags & TRUN_SAMPLE_FLAGS) {
          flags = view.getUint32(position);
          position += 4;
        }
        if (trunFlags & TRUN_COMPOSITION_OFFSET) {
          compositionOffset = version === 0 ? view.getUint32(position) : view.getInt32(position);
          position += 4;
        }

        samples.durations.push(duration);
        samples.sizes.push(size);
        samples.compositionOffsets.push(compositionOffset);
        if (!(flags & SAMPLE_IS_NON_SYNC)) samples.syncSamples.push(samples.sizes.length);
        dataOffset += size;
      }

      if (sampleCount > 0) {
        samples.chunks.push({ offset: chunkOffset, byteLength: dataOffset - chunkOffset, sampleCount });
      }
    }
  }
}

function assertChunksInMediaData(chunks: Chunk[], topLevel: Box[]) {
  const mediaData = topLevel.filter((box) => box.type === 'mdat');
  const isInside = ({ offset, byteLength }: Chunk) => mediaData.some((box) => (
    offset >= box.offset + box.headerSize && offset + byteLength <= box.offset + box.size
  ));
  if (!chunks.every(isInside)) throw new Error('The recording references data outside its media boxes.');
}

function writeProgressiveMp4(input: Blob, track: MovieTrack, samples: SampleTable) {
  const mediaDuration = sum(samples.durations);
  const movieDuration = Math.round(mediaDuration * MOVIE_TIMESCALE / track.timescale);
  const mediaByteLength = sum(samples.chunks.map((chunk) => chunk.byteLength));
  const ftyp = createFileType(track.codec);
  const mdatHeader = createMediaDataHeader(mediaByteLength);
  const zeroOffsets = samples.chunks.map(() => 0);
  let use64BitOffsets = false;
  let moov = createMovie(track, samples, zeroOffsets, false, mediaDuration, movieDuration);

  if (ftyp.length + moov.length + mdatHeader.length + mediaByteLength > UINT32_MAX) {
    use64BitOffsets = true;
    moov = createMovie(track, samples, zeroOffsets, true, mediaDuration, movieDuration);
  }

  // The moov size does not depend on offset values, only on their width.
  let offset = ftyp.length + moov.length + mdatHeader.length;
  const chunkOffsets = samples.chunks.map((chunk) => {
    const chunkOffset = offset;
    offset += chunk.byteLength;
    return chunkOffset;
  });
  moov = createMovie(track, samples, chunkOffsets, use64BitOffsets, mediaDuration, movieDuration);

  return new Blob([
    ftyp,
    moov,
    mdatHeader,
    ...samples.chunks.map((chunk) => input.slice(chunk.offset, chunk.offset + chunk.byteLength)),
  ], { type: input.type || 'video/mp4' });
}

function createFileType(codec: string) {
  const brands = ['isom', 'iso2', ...(codec === 'avc1' ? ['avc1'] : []), 'mp41'];
  return box('ftyp', fourCc('isom'), uint32(0x200), ...brands.map(fourCc));
}

function createMediaDataHeader(byteLength: number) {
  if (byteLength + 8 <= UINT32_MAX) return concat([uint32(byteLength + 8), fourCc('mdat')]);
  return concat([uint32(1), fourCc('mdat'), uint64(byteLength + 16)]);
}

function createMovie(
  track: MovieTrack,
  samples: SampleTable,
  chunkOffsets: number[],
  use64BitOffsets: boolean,
  mediaDuration: number,
  movieDuration: number,
) {
  const presentationStart = getPresentationStart(samples);
  const editList = presentationStart > 0
    ? [box('edts', fullBox('elst', 0, 0,
      uint32(1),
      uint32(movieDuration),
      uint32(presentationStart),
      uint32(0x00010000),
    ))]
    : [];

  return box('moov',
    createMovieHeader(movieDuration, track.trackId + 1),
    box('trak',
      patchTrackHeader(track, movieDuration),
      ...editList,
      box('mdia',
        patchMediaHeader(track, mediaDuration),
        track.hdlr,
        box('minf',
          ...track.mediaHeaders,
          createSampleTableBox(track, samples, chunkOffsets, use64BitOffsets),
        ),
      ),
    ),
  );
}

function createMovieHeader(duration: number, nextTrackId: number) {
  const identityMatrix = [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000];
  return fullBox('mvhd', 0, 0,
    uint32(0),
    uint32(0),
    uint32(MOVIE_TIMESCALE),
    uint32(duration),
    uint32(0x00010000),
    concat([uint16(0x0100), new Uint8Array(10)]),
    concat(identityMatrix.map(uint32)),
    new Uint8Array(24),
    uint32(nextTrackId),
  );
}

function patchTrackHeader(track: MovieTrack, duration: number) {
  const tkhd = track.tkhd.slice();
  const payload = track.tkhdHeaderSize;
  // Enabled and in movie, so players present the track.
  tkhd[payload + 3] |= 0x3;
  writeDuration(tkhd, payload, tkhd[payload] === 1 ? 28 : 20, duration);
  return tkhd;
}

function patchMediaHeader(track: MovieTrack, duration: number) {
  const mdhd = track.mdhd.slice();
  const payload = track.mdhdHeaderSize;
  writeDuration(mdhd, payload, mdhd[payload] === 1 ? 24 : 16, duration);
  return mdhd;
}

function writeDuration(boxBytes: Bytes, payload: number, fieldOffset: number, duration: number) {
  const view = toView(boxBytes);
  if (boxBytes[payload] === 1) {
    view.setBigUint64(payload + fieldOffset, BigInt(duration));
  } else {
    if (duration > UINT32_MAX) throw new Error('The recording is too long to rewrite.');
    view.setUint32(payload + fieldOffset, duration);
  }
}

function createSampleTableBox(
  track: MovieTrack,
  samples: SampleTable,
  chunkOffsets: number[],
  use64BitOffsets: boolean,
) {
  const { durations, sizes, compositionOffsets, syncSamples, chunks } = samples;
  const timeToSample = runLengths(durations);
  const sampleToChunk = runLengths(chunks.map((chunk) => chunk.sampleCount));
  const hasCompositionOffsets = compositionOffsets.some((value) => value !== 0);
  const hasNegativeOffsets = compositionOffsets.some((value) => value < 0);
  const allSync = syncSamples.length === sizes.length;
  const uniformSize = sizes.every((size) => size === sizes[0]);
  let firstChunk = 1;

  return box('stbl',
    track.stsd,
    fullBox('stts', 0, 0, uint32(timeToSample.length), ...timeToSample.map(({ count, value }) => (
      concat([uint32(count), uint32(value)])
    ))),
    ...(hasCompositionOffsets
      ? [fullBox('ctts', hasNegativeOffsets ? 1 : 0, 0, ...encodeCompositionOffsets(compositionOffsets))]
      : []),
    ...(allSync ? [] : [fullBox('stss', 0, 0, uint32(syncSamples.length), uint32Array(syncSamples))]),
    fullBox('stsc', 0, 0, uint32(sampleToChunk.length), ...sampleToChunk.map(({ count, value }) => {
      const entry = concat([uint32(firstChunk), uint32(value), uint32(1)]);
      firstChunk += count;
      return entry;
    })),
    uniformSize
      ? fullBox('stsz', 0, 0, uint32(sizes[0]), uint32(sizes.length))
      : fullBox('stsz', 0, 0, uint32(0), uint32(sizes.length), uint32Array(sizes)),
    use64BitOffsets
      ? fullBox('co64', 0, 0, uint32(chunkOffsets.length), ...chunkOffsets.map(uint64))
      : fullBox('stco', 0, 0, uint32(chunkOffsets.length), uint32Array(chunkOffsets)),
  );
}

function encodeCompositionOffsets(offsets: number[]) {
  const runs = runLengths(offsets);
  const entries = new Uint8Array(4 + runs.length * 8);
  const view = toView(entries);
  view.setUint32(0, runs.length);
  runs.forEach(({ count, value }, index) => {
    view.setUint32(4 + index * 8, count);
    view.setInt32(8 + index * 8, value);
  });
  return [entries];
}

/** Earliest composition time; an edit list shifts playback to start there. */
function getPresentationStart({ durations, compositionOffsets }: SampleTable) {
  let decodeTime = 0;
  let earliest = Infinity;
  for (let index = 0; index < durations.length; index += 1) {
    earliest = Math.min(earliest, decodeTime + compositionOffsets[index]);
    decodeTime += durations[index];
  }
  return Number.isFinite(earliest) && earliest > 0 ? earliest : 0;
}

function runLengths(values: number[]) {
  const runs: { count: number; value: number }[] = [];
  for (const value of values) {
    const last = runs[runs.length - 1];
    if (last && last.value === value) last.count += 1;
    else runs.push({ count: 1, value });
  }
  return runs;
}

function box(type: string, ...parts: Bytes[]) {
  return concat([uint32(8 + sum(parts.map((part) => part.length))), fourCc(type), ...parts]);
}

function fullBox(type: string, version: number, flags: number, ...parts: Bytes[]) {
  return box(type, uint32(((version & 0xff) << 24 | (flags & 0xffffff)) >>> 0), ...parts);
}

function concat(parts: Bytes[]) {
  const output = new Uint8Array(sum(parts.map((part) => part.length)));
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function uint16(value: number) {
  const bytes = new Uint8Array(2);
  toView(bytes).setUint16(0, value);
  return bytes;
}

function uint32(value: number) {
  const bytes = new Uint8Array(4);
  toView(bytes).setUint32(0, value);
  return bytes;
}

function uint64(value: number) {
  const bytes = new Uint8Array(8);
  toView(bytes).setBigUint64(0, BigInt(value));
  return bytes;
}

function uint32Array(values: number[]) {
  const bytes = new Uint8Array(values.length * 4);
  const view = toView(bytes);
  values.forEach((value, index) => view.setUint32(index * 4, value));
  return bytes;
}

function fourCc(type: string) {
  return new Uint8Array([...type].map((character) => character.charCodeAt(0)));
}

function readType(bytes: Bytes, offset: number) {
  return String.fromCharCode(...bytes.subarray(offset, offset + 4));
}

function copyBox(bytes: Bytes, { offset, size }: Box) {
  return bytes.slice(offset, offset + size);
}

function toView(bytes: Bytes) {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function sum(values: number[]) {
  let total = 0;
  for (const value of values) total += value;
  return total;
}
