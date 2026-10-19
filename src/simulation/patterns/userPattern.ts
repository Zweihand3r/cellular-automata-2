import type {
  CapturedPatternRule, PatternCatalogueDefinition, UserPatternId,
} from '../../constants/patterns/patternDefinitions';
import { createRuleNeighborhoodMask, isEditableRuleNeighborhoodOffset } from '../rules/ruleNeighborhood';
import { normalizeOuterTotalisticRule } from '../rules/ruleCatalog';
import type { GridStateRegion } from '../selection/gridSelection';
import type { DecodedPattern } from './decodePatternRle';

export const MAX_USER_PATTERN_CELLS = 4 * 1024 * 1024;
export const MAX_PATTERN_NAME_LENGTH = 80;

export type UserPatternMetadata = {
  version: 1;
  definition: PatternCatalogueDefinition & { id: UserPatternId; capturedRule: CapturedPatternRule };
  createdAt: number;
  sourceGrid: { columns: number; rows: number };
};

export type EmbeddedUserPattern = { metadata: UserPatternMetadata; cells: string };

export type UserPatternData = { metadata: UserPatternMetadata; decoded: DecodedPattern };

export function isUserPatternId(value: unknown): value is UserPatternId {
  return typeof value === 'string' && /^user:[a-zA-Z0-9-]{1,80}$/.test(value);
}

export function validatePatternName(value: string) {
  const name = value.trim();
  if (!name || name.length > MAX_PATTERN_NAME_LENGTH) {
    throw new Error(`Enter a pattern name between 1 and ${MAX_PATTERN_NAME_LENGTH} characters.`);
  }
  return name;
}

export function createUserPattern(
  capture: GridStateRegion, capturedRule: CapturedPatternRule, name: string,
): UserPatternData {
  name = validatePatternName(name);
  const { width, height } = capture.bounds;
  if (width * height > MAX_USER_PATTERN_CELLS || capture.data.length !== width * height * 4) {
    throw new Error('The selection is too large or its capture is invalid.');
  }
  const maximumCountdown = capturedRule.stateCount - 2;
  let left = width, bottom = height, right = -1, top = -1;
  const states = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const raw = capture.data[(y * width + x) * 4];
      const countdown = Math.min(raw, maximumCountdown);
      const state = raw === 255 ? 1 : countdown > 0 ? capturedRule.stateCount - countdown : 0;
      states[y * width + x] = state;
      if (state) {
        left = Math.min(left, x); right = Math.max(right, x);
        bottom = Math.min(bottom, y); top = Math.max(top, y);
      }
    }
  }
  if (right < left) throw new Error('The selection contains no cells under Region A’s state range.');
  const croppedWidth = right - left + 1, croppedHeight = top - bottom + 1;
  const sourceStates = new Uint8Array(croppedWidth * croppedHeight);
  let occupiedCellCount = 0, maxSourceState = 0;
  // Readback is bottom-up; the shared pattern transform/preview path is top-down.
  for (let y = 0; y < croppedHeight; y++) {
    for (let x = 0; x < croppedWidth; x++) {
      const state = states[(top - y) * width + left + x];
      sourceStates[y * croppedWidth + x] = state;
      if (state) occupiedCellCount++;
      maxSourceState = Math.max(maxSourceState, state);
    }
  }
  const id: UserPatternId = `user:${crypto.randomUUID()}`;
  return {
    metadata: {
      version: 1, createdAt: Date.now(), sourceGrid: { ...capture.grid },
      definition: {
        id, name, category: 'other', rights: 'user', ruleKey: id,
        width: croppedWidth, height: croppedHeight, occupiedCellCount, maxSourceState,
        capturedRule: structuredClone(capturedRule),
      },
    },
    decoded: { width: croppedWidth, height: croppedHeight, occupiedCellCount, maxSourceState, sourceStates },
  };
}

export function validateUserPatternMetadata(value: unknown): UserPatternMetadata {
  const metadata = value as UserPatternMetadata | undefined;
  const definition = metadata?.definition;
  const rule = definition?.capturedRule;
  if (metadata?.version !== 1 || !definition || !isUserPatternId(definition.id)
    || definition.rights !== 'user' || definition.category !== 'other' || definition.ruleKey !== definition.id
    || typeof definition.name !== 'string' || validatePatternName(definition.name) !== definition.name
    || !Number.isFinite(metadata.createdAt)
    || !Number.isInteger(definition.width) || definition.width < 1
    || !Number.isInteger(definition.height) || definition.height < 1
    || definition.width * definition.height > MAX_USER_PATTERN_CELLS
    || !Number.isInteger(definition.occupiedCellCount) || definition.occupiedCellCount < 1
    || definition.occupiedCellCount > definition.width * definition.height
    || !Number.isInteger(definition.maxSourceState) || definition.maxSourceState < 1
    || !rule || !Array.isArray(rule.neighborhoodOffsets) || !Array.isArray(rule.birth) || !Array.isArray(rule.survival)
    || !Number.isInteger(rule.stateCount) || rule.stateCount < 2 || rule.stateCount > 256
    || definition.maxSourceState >= rule.stateCount
    || !metadata.sourceGrid || !Number.isInteger(metadata.sourceGrid.columns) || metadata.sourceGrid.columns < 1
    || !Number.isInteger(metadata.sourceGrid.rows) || metadata.sourceGrid.rows < 1) {
    throw new Error('Invalid custom pattern metadata.');
  }
  for (const offset of rule.neighborhoodOffsets) {
    if (!Array.isArray(offset) || !isEditableRuleNeighborhoodOffset(offset)) {
      throw new Error('Invalid custom pattern neighborhood.');
    }
  }
  const mask = createRuleNeighborhoodMask(rule.neighborhoodOffsets);
  if (mask.offsets.length !== rule.neighborhoodOffsets.length) throw new Error('Duplicate pattern neighborhood offsets.');
  const normalized = normalizeOuterTotalisticRule(rule, mask.offsets.length);
  if (JSON.stringify(normalized.birth) !== JSON.stringify(rule.birth)
    || JSON.stringify(normalized.survival) !== JSON.stringify(rule.survival)) {
    throw new Error('Invalid custom pattern rule.');
  }
  return {
    version: 1,
    createdAt: metadata.createdAt,
    sourceGrid: { columns: metadata.sourceGrid.columns, rows: metadata.sourceGrid.rows },
    definition: {
      id: definition.id, name: definition.name, category: 'other', rights: 'user', ruleKey: definition.id,
      width: definition.width, height: definition.height,
      occupiedCellCount: definition.occupiedCellCount, maxSourceState: definition.maxSourceState,
      capturedRule: {
        birth: [...normalized.birth], survival: [...normalized.survival], stateCount: normalized.stateCount,
        neighborhoodOffsets: mask.offsets.map(([x, y]) => [x, y]),
      },
    },
  };
}

export function decodeUserPattern(metadata: UserPatternMetadata, sourceStates: Uint8Array): DecodedPattern {
  const definition = metadata.definition;
  if (sourceStates.length !== definition.width * definition.height) throw new Error('Invalid custom pattern payload size.');
  let occupiedCellCount = 0, maxSourceState = 0;
  for (const state of sourceStates) {
    if (state >= definition.capturedRule.stateCount) throw new Error('Custom pattern state is outside its rule range.');
    if (state) occupiedCellCount++;
    maxSourceState = Math.max(maxSourceState, state);
  }
  if (occupiedCellCount !== definition.occupiedCellCount || maxSourceState !== definition.maxSourceState) {
    throw new Error('Custom pattern payload does not match its metadata.');
  }
  return { width: definition.width, height: definition.height, occupiedCellCount, maxSourceState, sourceStates };
}

export function encodeEmbeddedPattern(metadata: UserPatternMetadata, decoded: DecodedPattern): EmbeddedUserPattern {
  let binary = '';
  for (let offset = 0; offset < decoded.sourceStates.length; offset += 4096) {
    binary += String.fromCharCode(...decoded.sourceStates.subarray(offset, offset + 4096));
  }
  return { metadata: structuredClone(metadata), cells: btoa(binary) };
}

export function decodeEmbeddedPattern(value: unknown) {
  const embedded = value as EmbeddedUserPattern | undefined;
  const metadata = validateUserPatternMetadata(embedded?.metadata);
  if (typeof embedded?.cells !== 'string' || embedded.cells.length > Math.ceil(MAX_USER_PATTERN_CELLS / 3) * 4) {
    throw new Error('Invalid embedded pattern payload.');
  }
  const bytes = Uint8Array.from(atob(embedded.cells), (char) => char.charCodeAt(0));
  return { metadata, decoded: decodeUserPattern(metadata, bytes) };
}
