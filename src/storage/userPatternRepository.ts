import {
  decodeUserPattern,
  validateUserPatternMetadata,
  type UserPatternMetadata,
} from '../simulation/patterns/userPattern';
import type { DecodedPattern } from '../simulation/patterns/decodePatternRle';
import { listLibraryEntries, readLibraryPayload, writeLibraryEntry } from './libraryDatabase';

export async function listUserPatterns() {
  const entries = await listLibraryEntries<UserPatternMetadata>('pattern');
  return entries.map((entry) => {
    const metadata = validateUserPatternMetadata(entry.metadata);
    if (entry.id !== metadata.definition.id || !Number.isSafeInteger(entry.byteLength) || entry.byteLength < 0) {
      throw new Error('Invalid pattern library entry.');
    }
    return { ...entry, metadata };
  }).sort((left, right) => right.metadata.createdAt - left.metadata.createdAt);
}

export async function loadUserPattern(metadata: UserPatternMetadata): Promise<DecodedPattern> {
  const payload = await readLibraryPayload(metadata.definition.id);
  if (payload.size !== metadata.definition.width * metadata.definition.height) throw new Error('Invalid pattern library payload.');
  return decodeUserPattern(metadata, new Uint8Array(await payload.arrayBuffer()));
}

export async function saveUserPattern(metadata: UserPatternMetadata, decoded: DecodedPattern) {
  metadata = validateUserPatternMetadata(metadata);
  decodeUserPattern(metadata, decoded.sourceStates);
  return writeLibraryEntry(metadata.definition.id, 'pattern', metadata,
    new Blob([new Uint8Array(decoded.sourceStates).buffer]));
}
