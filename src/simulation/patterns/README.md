# Runtime pattern catalogue

The catalogue separates eager typed metadata from lazy cell payloads. It is
shared by fixed seeds, brushes, previews, and captured user patterns.

## Loading and activation

- [patternDefinitions.ts](../../constants/patterns/patternDefinitions.ts) owns
  bundled dimensions, occupied counts, maximum source state, exact rule keys,
  rights, tags, and presentation data.
- [assets/patterns](../../assets/patterns/) holds one normalized RLE per bundled
  entry. [patternCatalog.ts](patternCatalog.ts) discovers them with lazy Vite
  imports, deduplicates requests, validates metadata, caches decoded data, and
  notifies preview subscribers.
- [fixedPattern.ts](fixedPattern.ts) derives transformed footprints from metadata
  and owns D4 transforms, clipping, tiling, and source-state masks. Synchronous
  transformed/mask readers require an already loaded payload.
- Seed/brush activation and snapshot restore await `loadDecodedPattern` through
  [target-versioned actions](../../state/patternPayloadActions.ts). Slow earlier
  loads cannot replace newer choices; failures retain prior selection and
  surface through notification/retry UI.
- Randomizer rolls stay synchronous: the Specimens focus loads its few
  specimens' payloads when the randomizer starts and rolls only loaded ones, setting the
  documented rule through the same update as the pattern rule policy
  ([patternRuleUpdate.ts](../../state/instrument/patternRuleUpdate.ts); see
  the [randomizer README](../../state/randomizer/README.md)).

To add a bundled pattern, add metadata plus its normalized RLE, keep dimensions/
occupied count/maximum state synchronized, and validate the exact documented
rule and every supported transform. Never import payload assets directly from
UI/state modules. Source evidence and promotion methodology live in the
[research set](../../../docs/ca-rule-pattern-research/README.md).

## User patterns and capture

[useUserPatternStore.ts](../../state/useUserPatternStore.ts) loads local-library
metadata into the same catalogue and owns save/rename/delete. IDs are
`user:<uuid>`; payloads stay lazy. Favorites, recents, transforms, placement,
previews, seeds, and brushes use the existing paths for both sources.

Stored inline rule/neighbourhood data is authoritative. Runtime names resolve
against exact B/S/C and offsets, including extended presets; unmatched rules
display Custom. Renaming catalogue presets must not change saved rule data.

[UserPatternCaptureForm](../../controls/components/domain/patterns/UserPatternCaptureForm.tsx)
is shared by catalogue and selection entry points. Opening the form captures a
draft; opening a selection action list does not.
[captureUserPatternDraft.ts](../../state/captureUserPatternDraft.ts) uses
[selectionCapture.ts](../selection/selectionCapture.ts) for fresh bytes even
when the diagnostic preview or Selection tool is off. Manual capture reserves
the next read behind an in-flight preview; polling skips while the gate is busy.

Capture freezes cells, Region A's applied rule and actual offsets, grid metadata,
and split notice at request time. Omit enabled counts that exceed the actual
neighbour count. Selection/grid changes during readback reject the draft.
Later simulation/rule changes cannot alter Save. Refresh replaces the displayed
draft only on success; failures retain it and its name.

Save writes the displayed draft without another GPU read. Failed saves retain
it for retry; dismissal discards unsaved work. An already-started write can
finish after dismissal. Capture effects reuse pending requests during Strict
Mode replay and ignore completions after unmount. Saving never mutates cells,
selection, or tool mode.

## Payload semantics and lifetime

[createUserPattern](userPattern.ts) clamps refractory R to Region A's C-2,
preserves alive cells, crops empty outer margins, and rejects an empty result.
Interior gaps remain. Source storage is top-down, one byte per cell:
0 empty, 1 alive, C-R for refractory countdown R, supporting C256 without the
bundled RLE decoder. Age, Trails, lineage, original location, regional layout,
and visual settings are excluded. Split capture warns about Region A semantics.

Cells/rules are immutable; rename updates only the name. Deletion removes
persisted data and collection references, but loaded copies remain usable by
active tools and session snapshots. [Storage](../../storage/README.md) owns
transactions/byte accounting; [snapshots](../../state/snapshots/README.md) owns
portable fixed-brush dependencies and session-only restore.

RLE file import/export and editable user categories are not implemented.
The existing body decoder is the extension point for future import work.
