# Instrument and application state

Zustand owns editable configuration, UI state, and commands. Live cells,
render targets, camera poses, and animation accumulators belong to the engines.
React canvas components translate store state into engine settings; controls
subscribe to the relevant stores directly.

## Ownership

| Owner | Responsibility |
| --- | --- |
| [useInstrumentStore.ts](useInstrumentStore.ts), [instrument/](instrument/) | 2D configuration, composed from transport, canvas, grid, display, rule, seed, brush, lineage, and visual slices |
| [useVolumeInstrumentStore.ts](useVolumeInstrumentStore.ts), [volume/](volume/) | Independent Volume configuration and actions |
| [useInstrumentModeStore.ts](useInstrumentModeStore.ts) | Persisted simulation family (`2d`/`3d`) that selects the mounted canvas |
| [useInstrumentViewMode.ts](useInstrumentViewMode.ts) | Visible-mode selector and `setInstrumentViewMode`, derived from the family and `displayMode` |
| [useRandomizerStore.ts](useRandomizerStore.ts), [useVolumeRandomizerStore.ts](useVolumeRandomizerStore.ts) | Per-instrument generation strategies, locks, color links, and session generation context |
| [useUiStore.ts](useUiStore.ts) | Panel navigation, layout, section visibility, and theme preferences |
| [useGridSelectionStore.ts](useGridSelectionStore.ts), [useCanvasExportStore.ts](useCanvasExportStore.ts) | Session selection/readback, image export and video recording coordination |
| [useSnapshotStore.ts](useSnapshotStore.ts) | Saved configurations and manually/randomizer-captured session history |
| [usePatternCatalogueStore.ts](usePatternCatalogueStore.ts), [useUserPatternStore.ts](useUserPatternStore.ts) | Catalogue discovery and the local user-pattern library |

The simulation families are `2d | 3d`. Visible `2d | 2.5d | 3d` is derived:
2.5D is the 2D store with `displayMode: 'spatial'`. Use
`setInstrumentViewMode` for user mode changes. Plane/Planet are scene forms of
that same simulation; changing view or form preserves its grid and live state.
Switching simulation family mounts the other canvas and recreates GPU state.

## Actions and engine commands

- Put user operations in named actions so sections, toolbars, shortcuts, and
  console commands share validation and side effects. Keyboard bindings live
  in the [keymap](../app/shortcuts/instrumentKeymap.ts), which calls these
  actions per view (2D/2.5D/3D) and guards designer state; panel requests from
  shortcuts (Tab, ?, Ctrl/Cmd+S) are `useUiStore` panel commands consumed by
  ControlPanel.
- Command tokens such as seed apply, clear, step, burst, and camera commands
  are consumed by lifecycle-bound engine hooks. Editing configuration alone
  must not accidentally replay a command. Keep parameter-preview edits separate
  from explicit application; see [seeding](../simulation/seeding/README.md).
- Grid metrics report resolved engine dimensions back to state;
  [grid reconciliation](../simulation/engine/README.md#grid-and-viewport) owns
  how dimension and metadata-only updates affect seeds and dependent settings.
- [patternPayloadActions.ts](patternPayloadActions.ts) versions asynchronous
  requests by target. Seed/brush activation and snapshot restore must wait for
  payload readiness and reject superseded completions.
- Full-instrument randomizer patches use the shared application helpers and
  snapshot-capture notifications. Keep generation context in the matching
  randomizer store; [visual generation](../visual/README.md) explains rebasing.

## Lifetime and persistence

Instrument stores hold configuration across panel and view changes. Persistence
is explicit: UI/mode preferences, randomizer preference whitelists, pattern
collections, saved snapshots, and color-picker preferences have their own
storage paths. Do not persist an entire instrument or randomizer store.
The user-pattern library uses [IndexedDB](../storage/README.md).

[Typed snapshots](snapshots/README.md) define portable instrument configuration.
Transient selection geometry, camera poses/motion, command tokens, previews,
export preferences, GPU cells, and visual generation context are outside that
contract. Session history also contains configuration snapshots, not recordings
of evolving cells.

When adding state, choose its owner and lifetime first, then update its action,
engine adapter, snapshot contract if applicable, and local README. Shared
concepts may reuse pure helpers; stores and live engines remain independent.
