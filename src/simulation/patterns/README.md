# Runtime Pattern Catalogue

The pattern catalogue separates small, eagerly loaded metadata from the RLE
payloads used to create previews and simulation masks.

- `src/constants/patterns/patternDefinitions.ts` is the single typed metadata
  catalogue. Dimensions, occupied-cell counts, maximum source state, rule
  keys, rights, tags, and presentation data are available without loading an
  RLE.
- `src/assets/patterns/<pattern-id>.rle` stores one normalized payload for each
  catalogue entry.
- `patternCatalog.ts` discovers those assets with Vite's lazy `import.meta.glob`
  imports. `loadDecodedPattern` deduplicates concurrent requests, validates the
  decoded payload against its metadata, caches it, and notifies preview
  subscribers.
- `fixedPattern.ts` derives footprints from metadata. Its synchronous mask and
  transformed-pattern readers require the requested payload to have been
  loaded first.

Pattern selection and application actions therefore load a payload before
activating a fixed seed or pattern brush. Target-scoped request versions keep
a slow earlier import from replacing a newer seed, brush, or snapshot choice.
Load failures leave the previous selection intact and are surfaced through the
notification or preview retry UI.

To add a pattern:

1. Add its metadata entry to `patternDefinitions.ts`.
2. Add the normalized RLE as `src/assets/patterns/<id>.rle`.
3. Keep the metadata dimensions, occupied-cell count, and maximum source state
   synchronized with the decoded payload.
4. Validate the source states against the documented rule and exercise every
   supported transform before shipping.

Do not import payload assets directly from UI or state modules. Use
`loadDecodedPattern` at asynchronous activation boundaries and the synchronous
loaded-pattern readers only after that promise resolves.
