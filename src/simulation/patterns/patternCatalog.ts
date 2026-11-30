import {
  PATTERN_DEFINITIONS,
  type PatternCatalogueDefinition,
  type PatternDefinition,
  type PatternId,
} from '../../constants/patterns/patternDefinitions';
import {
  decodePatternRle,
  type DecodedPattern,
} from './decodePatternRle';
import {
  decodeEmbeddedPattern,
  encodeEmbeddedPattern,
  isUserPatternId,
  type UserPatternMetadata,
  type EmbeddedUserPattern,
} from './userPattern';

export const DEFAULT_PATTERN_ID: PatternId = 'life-b3s23-glider';

const definitionsById = new Map<string, PatternCatalogueDefinition>();
const decodedPatterns = new Map<string, DecodedPattern>();
const patternLoads = new Map<string, Promise<DecodedPattern>>();
const patternLoadErrors = new Map<string, Error>();
const patternLoadListeners = new Set<() => void>();
// Counts load and error changes, so readers of several patterns can
// re-check them together.
let patternLoadVersion = 0;
const userPatterns = new Map<string, { metadata: UserPatternMetadata; load: () => Promise<DecodedPattern> }>();
const embeddedPatternCells = new Map<string, string>();
const patternPayloadModules = import.meta.glob<string>(
  '../../assets/patterns/*.rle',
  {
    import: 'default',
    query: '?raw',
  },
);

for (const definition of PATTERN_DEFINITIONS) {
  if (definitionsById.has(definition.id)) {
    throw new Error(`Duplicate pattern definition: ${definition.id}.`);
  }

  definitionsById.set(definition.id, definition);

  if (!getPatternPayloadModule(definition.id)) {
    throw new Error(`Missing pattern payload: ${definition.id}.rle.`);
  }
}

for (const payloadPath of Object.keys(patternPayloadModules)) {
  const patternId = payloadPath.match(/\/([^/]+)\.rle$/)?.[1];

  if (!patternId || !definitionsById.has(patternId)) {
    throw new Error(`Pattern payload has no catalogue entry: ${payloadPath}.`);
  }
}

export function isPatternId(value: unknown): value is PatternId {
  return typeof value === 'string' && (definitionsById.has(value) || isUserPatternId(value));
}

export function getAvailablePatternDefinitions() {
  return [...definitionsById.values()];
}

export function registerUserPattern(
  metadata: UserPatternMetadata,
  load: () => Promise<DecodedPattern>,
  decoded?: DecodedPattern,
) {
  const id = metadata.definition.id;
  const existing = userPatterns.get(id)?.metadata.definition;
  assertCompatibleUserPattern(existing, metadata.definition);
  const cached = decodedPatterns.get(id);
  if (decoded && cached && (cached.sourceStates.length !== decoded.sourceStates.length
    || cached.sourceStates.some((state, index) => state !== decoded.sourceStates[index]))) {
    throw new Error('Custom pattern cells are immutable; save a new pattern instead.');
  }
  userPatterns.set(id, { metadata, load });
  definitionsById.set(id, metadata.definition);
  if (decoded) decodedPatterns.set(id, decoded);
  notifyPatternLoadListeners();
}

function assertCompatibleUserPattern(existing: PatternDefinition | undefined, incoming: PatternDefinition) {
  if (existing && (JSON.stringify(existing.capturedRule) !== JSON.stringify(incoming.capturedRule)
    || existing.width !== incoming.width || existing.height !== incoming.height
    || existing.occupiedCellCount !== incoming.occupiedCellCount || existing.maxSourceState !== incoming.maxSourceState)) {
    throw new Error('A different custom pattern already uses this ID.');
  }
}

export function captureEmbeddedUserPattern(patternId: PatternId): EmbeddedUserPattern[] {
  if (!isUserPatternId(patternId)) return [];
  const entry = userPatterns.get(patternId);
  if (!entry) throw new Error('The custom pattern is unavailable.');
  let cells = embeddedPatternCells.get(patternId);
  if (cells === undefined) {
    cells = encodeEmbeddedPattern(entry.metadata, getLoadedDecodedPattern(patternId)).cells;
    embeddedPatternCells.set(patternId, cells);
  }
  return [{ metadata: structuredClone(entry.metadata), cells }];
}

export async function restoreEmbeddedUserPatterns(patterns: readonly EmbeddedUserPattern[]) {
  for (const embedded of patterns) {
    const { metadata, decoded } = decodeEmbeddedPattern(embedded);
    const id = metadata.definition.id;
    if (userPatterns.has(id)) {
      assertCompatibleUserPattern(userPatterns.get(id)!.metadata.definition, metadata.definition);
      const existing = await loadDecodedPattern(id);
      if (existing.sourceStates.length !== decoded.sourceStates.length
        || existing.sourceStates.some((value, index) => value !== decoded.sourceStates[index])) {
        throw new Error('A different custom pattern already uses this ID.');
      }
      // A snapshot must not undo a later rename in the user's library.
      continue;
    }
    registerUserPattern(metadata, () => Promise.resolve(decoded), decoded);
  }
}

export function getPatternDefinition(patternId: PatternId | string) {
  const definition = definitionsById.get(patternId);

  if (!definition) {
    throw new Error(`Unknown pattern definition: ${patternId}.`);
  }

  return definition;
}

export function getLoadedDecodedPattern(
  pattern: PatternDefinition | PatternId,
) {
  const definition = typeof pattern === 'string'
    ? getPatternDefinition(pattern)
    : pattern;
  const cached = decodedPatterns.get(definition.id);

  if (!cached) {
    throw new Error(
      `Pattern payload has not been loaded: ${definition.id}.`,
    );
  }

  return cached;
}

export function getLoadedDecodedPatternOrNull(
  pattern: PatternDefinition | PatternId,
) {
  const definition = typeof pattern === 'string'
    ? getPatternDefinition(pattern)
    : pattern;

  return decodedPatterns.get(definition.id) ?? null;
}

export function getPatternLoadError(pattern: PatternDefinition | PatternId) {
  const definition = typeof pattern === 'string'
    ? getPatternDefinition(pattern)
    : pattern;

  return patternLoadErrors.get(definition.id) ?? null;
}

export function getPatternLoadVersion() {
  return patternLoadVersion;
}

export function subscribeToPatternLoads(listener: () => void) {
  patternLoadListeners.add(listener);

  return () => {
    patternLoadListeners.delete(listener);
  };
}

export function loadDecodedPattern(
  pattern: PatternDefinition | PatternId,
): Promise<DecodedPattern> {
  const definition = typeof pattern === 'string'
    ? getPatternDefinition(pattern)
    : pattern;
  const cached = decodedPatterns.get(definition.id);

  if (cached) {
    return Promise.resolve(cached);
  }

  const pending = patternLoads.get(definition.id);

  if (pending) {
    return pending;
  }

  const userPattern = userPatterns.get(definition.id);
  const payloadModule = getPatternPayloadModule(definition.id);

  if (!payloadModule && !userPattern) {
    return Promise.reject(
      new Error(`Missing pattern payload: ${definition.id}.rle.`),
    );
  }

  if (patternLoadErrors.delete(definition.id)) {
    notifyPatternLoadListeners();
  }

  const payload = userPattern ? userPattern.load() : payloadModule!().then(decodePatternRle);
  const load = payload
    .then((decoded) => {
      validateDecodedPattern(definition, decoded);
      decodedPatterns.set(definition.id, decoded);
      patternLoads.delete(definition.id);
      notifyPatternLoadListeners();
      return decoded;
    })
    .catch((error: unknown) => {
      const loadError = new Error(
        `Could not load pattern ${definition.name}.`,
        { cause: error },
      );

      patternLoads.delete(definition.id);
      patternLoadErrors.set(definition.id, loadError);
      notifyPatternLoadListeners();
      throw loadError;
    });

  patternLoads.set(definition.id, load);
  return load;
}

export function patternHasRefractoryStates(
  pattern: PatternDefinition | PatternId,
) {
  const definition = typeof pattern === 'string'
    ? getPatternDefinition(pattern)
    : pattern;

  return definition.maxSourceState > 1;
}

function getPatternPayloadModule(patternId: string) {
  return patternPayloadModules[`../../assets/patterns/${patternId}.rle`];
}

function validateDecodedPattern(
  definition: PatternDefinition,
  decoded: DecodedPattern,
) {
  const metadataMatches = (
    decoded.height === definition.height
    && decoded.maxSourceState === definition.maxSourceState
    && decoded.occupiedCellCount === definition.occupiedCellCount
    && decoded.width === definition.width
  );

  if (!metadataMatches) {
    throw new Error(
      `Pattern payload metadata does not match ${definition.id}.`,
    );
  }
}

function notifyPatternLoadListeners() {
  patternLoadVersion += 1;
  patternLoadListeners.forEach((listener) => listener());
}
