# Milestones

## Epic: Pattern Catalogue And Fixed Seeds

Status: **Active**

Goal: turn the runtime pattern catalogue into one reusable fixed-pattern
source for discovery, whole-grid seeding, and Seed Designer. Keep the existing
procedural seed modes intact and reuse their preview, placement, age, and
lineage infrastructure where it fits. Fixed brushes will follow the Draw UI
overhaul.

### Working Rules

- Keep the TypeScript pattern definitions authoritative at runtime. Research
  docs and ignored cache data remain provenance and verification material.
- Treat `Fixed` as a distinct, opt-in source, not another procedural pattern or
  a replacement for the current procedural modes. Keep it out of random seed
  selection until that policy is designed explicitly.
- Include multistate patterns. Mapping to the documented rule must reproduce
  their refractory phase; other active rules may adapt that phase to their
  available state range.
- Preserve explicit seed application and existing left-add/right-erase brush
  behavior. Applying a documented rule remains an explicit, undoable action.
- Run only relevant automated checks at each phase. Defer browser validation
  until the complete milestone is wired.

## Phase 1: Shared Fixed-Pattern Foundation

- [x] Move decoded-pattern lookup and caching out of catalogue presentation so
  simulation and UI consumers share one source.
- [x] Add one fixed-pattern configuration containing pattern ID, canonical D4
  transform, placement offset, and single/repeat placement settings. Derive the
  transformed footprint instead of storing editable pattern dimensions.
- [x] Build one mask/placement path for RLE states, transforms, clipping, and
  tiling. Map live and refractory source states into the engine's `R` contract
  and stamp age/lineage without duplicating seed and brush generators.
- [x] Support both whole-grid replacement for seeds and local additive stamps
  for brushes. Keep placement reusable for later procedural tiling.
- [x] Add dormant fixed-pattern store defaults for Seed and Brush so Phase 2
  can activate the shared source without parallel state models.

Phase check: run focused deterministic pattern/transform checks where
practical, then `npm run lint`, `npm run build`, and `git diff --check`.

## Phase 2: Catalogue And Seed Workflows

- [x] Add `Fixed` to Seed. Show the selected pattern, transformed footprint,
  age stamp, X/Y offset, and catalogue navigation while hiding irrelevant
  procedural and editable width/height controls. Switching to Fixed reapplies
  an existing selection; catalogue selection in Seed context applies it.
- [x] Add Fixed to Seed Designer without replacing its pause/preview session.
  Catalogue selection updates the draft preview only; the designer's existing
  Apply actions remain the live-grid commit point. Add D4 transforms and
  `Preview: Age | Refractory`, using a tonal refractory-state gradient.
- [x] Add reusable favorites and a persisted recent-pattern history. Show
  segmented Favorites/Recent choices in Fixed Seed and Seed Designer, plus
  the newest twelve recents as designer shortcuts; keep the full catalogue as
  the discovery and fallback surface.
- [x] Wire an explicit pattern-rule policy with rule/neighborhood detail and an
  undo notification. Ensure selection only changes the rule when that policy
  is enabled, and remove any remaining presentation-only rule actions.
- [x] Add designer-only `Single | Repeat` placement with read-only pattern
  size, explicit columns/rows, X/Y gaps, and offsets. Keep complete Fixed
  instances intact and retain area tiling for later procedural use.
- [x] Add category-first catalogue discovery with tokenized search and one
  combined filter popover for collection, category, current rule, state count,
  and multi-select tags. Keep discovery state session-only, the fixed controls
  outside the scrolling list, and expanded previews lazy.

Phase check: run `npm run lint`, `npm run build`, and `git diff --check`, then
perform one final browser pass covering the implemented catalogue and seed
contexts, binary and multistate previews, seed apply/designer draft behavior,
transforms, tiling, keyboard use, and narrow layouts.

### Exit Condition

All catalogue patterns can be discovered and used as reproducible fixed seeds
through shared generation and placement code. Seed Designer previews the same
result it applies, documented rules remain explicit and undoable, procedural
workflows remain intact, and the complete flow passes the final browser
regression check.

### Deferred

- Recent-pattern shortcuts in the Home Patterns section.
- The Draw UI overhaul and fixed-pattern Brush/Brush Designer workflows,
  including real brush catalogue contexts and removal of the temporary role
  selector.
- A pointer-position or radial brush transform menu; right-click remains erase.
- Per-pattern reference links in the catalogue and the consolidated About
  section.
- Fixed-pattern snapshot persistence and snapshot-version migrations.
- Persistent emitters, pattern editing, and 3D pattern integration.
