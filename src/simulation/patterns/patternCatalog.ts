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

export const DEFAULT_PATTERN_ID: PatternId = 'life-b3s23-glider';

const definitionsById = new Map<string, PatternCatalogueDefinition>();
const decodedPatterns = new Map<string, DecodedPattern>();
const patternLoads = new Map<string, Promise<DecodedPattern>>();
const patternLoadErrors = new Map<string, Error>();
const patternLoadListeners = new Set<() => void>();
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
  return typeof value === 'string' && definitionsById.has(value);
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

  const payloadModule = getPatternPayloadModule(definition.id);

  if (!payloadModule) {
    return Promise.reject(
      new Error(`Missing pattern payload: ${definition.id}.rle.`),
    );
  }

  if (patternLoadErrors.delete(definition.id)) {
    notifyPatternLoadListeners();
  }

  const load = payloadModule()
    .then((rle) => {
      const decoded = decodePatternRle(rle);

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
  patternLoadListeners.forEach((listener) => listener());
}
