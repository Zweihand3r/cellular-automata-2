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

## Captured user patterns

The Pattern Catalogue has separate collapsible My patterns and Built-in patterns
groups. `useUserPatternStore` loads IndexedDB metadata, registers it with the same
catalogue lookup, and provides save, rename and delete actions. Payload loading
is still lazy. User IDs are namespaced `user:<uuid>`; bundled IDs stay unchanged.
Favorites, recent choices, rule policies, transforms, placement, previews, seeds
and brushes share the existing paths for both sources.

Captured rules resolve to the same catalogue names and preset sources as built-in
patterns when B/S counts, state count and neighborhood offsets match exactly.
This includes extended-neighborhood catalogue rules. Unmatched configurations
are labelled Custom, with their B/S/C notation shown in pattern properties.
Names are resolved at runtime; the stored inline rule remains authoritative.

The My patterns header's Add button opens an anchored popover and immediately
captures a temporary draft through `captureUserPatternDraft.ts`. The name field,
read-only `PatternPreview` and shared `PatternProperties` grid show exactly what
will be saved. Category remains read-only Other; no category selector is exposed.
The preview's transform rail is omitted because this form saves the captured
orientation. The section body retains library counts, size and storage errors.
`UserPatternCaptureForm` owns this workflow independently of its trigger. Selection
menus reuse it in place as a shortcut; their action lists do not start a capture
or move the user to the catalogue.

Draft capture requests fresh bytes through `selectionCapture.ts`, even if
the diagnostic preview is hidden or Selection mode is off. The engine captures
Region A's applied rule masks and actual neighborhood offsets at read-request
time. Enabled B/S counts above the captured neighborhood's actual neighbor count
are omitted because the simulation cannot reach them. Manual requests reserve
the next read after any in-flight preview read;
preview polling skips while the shared gate is busy. No new polling loop is added.
Changing selection or grid during the read rejects the draft rather than capturing
an unrelated area. After capture, the draft's cells, rule, neighborhood and split
notice are frozen; later simulation, rule or selection changes do not affect Save.
`useUserPatternStore.savePattern` writes that draft without another GPU read.
Failed saves retain the draft/name for retry. Cancel or popover dismissal discards
an unsaved draft; no pattern is registered or persisted until Save. A write already
started by Save can finish after dismissal. Saving never mutates the grid, tool
mode or selection. The form reuses its pending capture during Strict Mode effect
replay and ignores captures completed after it unmounts.

`createUserPattern` clamps refractory countdowns to Region A's C-2 maximum (C2
therefore removes them), preserves living cells, then crops empty outer rows and
columns. Interior gaps remain. Empty normalized captures are rejected. The result
uses the existing top-down source-state representation: 0 empty, 1 live, and C-R
for refractory countdown R. This supports the full C256 range without routing
user payloads through the bundled RLE decoder. Captures include source grid
dimensions as metadata, but do not reproduce regional layout, original location,
Age, Trails, lineage or visual settings. The save UI warns when split rules are on.

User cell payloads/rules are immutable; rename changes only the name. Deleting a
library entry removes its persisted bytes and collection references. Already
loaded copies remain available for active tools and snapshots for the session.
Storage behavior and byte accounting are documented in `src/storage/README.md`.

2D snapshots now include an additive `userPatterns` dependency array, empty for
built-in brushes. A custom fixed-brush reference carries validated metadata and
base64 logical cells, so deleting the library entry or moving the snapshot does
not break it. Encoding is cached for unchanged cells. Snapshot restore uses a
session copy, never silently imports into My patterns, preserves an existing
library rename, and rejects conflicting IDs. The schema version stays unchanged:
omitted dependencies default to [] for older current-version configurations with
built-in references. Fixed-pattern seed snapshot support remains outside this
first pass; snapshots still restore procedural seed settings.

RLE file import/export and editable categories are deferred. The existing RLE
body decoder remains the starting point for that later import feature.
