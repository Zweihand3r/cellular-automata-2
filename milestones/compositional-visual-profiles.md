# Compositional Visual Profiles Milestone Archive

This document preserves the completed compositional visual-system plan and its
final verification outcome. It remains architectural and historical context;
`src/visual/README.md` is the concise current implementation reference.

## Epic: Compositional Visual Profiles

Status: **Complete** (2026-09-19)

Goal: replace exclusive shading modes with coherent visual profiles composed
from a base background/mono treatment and independently enabled Age,
Refractory, and Trails layers. Complete and stabilize the system in 2D before
porting the same composition and lifecycle to the Volume instrument.

## Fixed Decisions

- Rename tagged post-death `Decay` to `Trails`; rename the existing frame
  feedback `Trails` control to `Persistence`.
- Compose 2D cells in this order: Background, Trails, Refractory, Mono, Age,
  then lineage/glow. Refractory replaces Trails where both masks apply; Volume
  adopts the same priority after the 2D behavior is pinned.
- Port the compositional lifecycle to Volume without Volume-specific Trails
  policy first. Non-looping Trails clamp at their terminal gradient color and
  remain tagged and visible until birth; looping Trails wrap. Do not infer
  expiry or visibility from the terminal color, Background, or loop setting.
  Existing Age sizing remains living-cell-only, while Refractory and Trails
  use the normal voxel size in the initial port.
- Keep Trails onset independent of layer visibility: `At death` preserves the
  current overlap; `After refractory` produces Age -> Refractory -> Trails.
- A composition lock preserves all layer toggles and Trails onset during
  randomization; manual layer and recipe controls remain available. Existing
  timing locks remain separate. Exact per-layer appearance locks are deferred;
  the Active visual style option provides targeted family-aware layer
  regeneration without imposing cross-strategy lock semantics. Disabled layers
  retain full appearance data.
- The compact 2D Visual section uses segmented `A R T` layer toggles plus an
  eight-recipe Composition action. Direct toggles preserve Trails onset;
  explicit recipes apply their recommended onset and may be reapplied.
- Compact Age, Refractory, and Trails rows remain visible while disabled and
  provide their randomizer, activation, timing summary, and gradient preview.
  The full Visual Customization screen remains the detailed editor.
- Number shortcuts treat Age and Trails as deterministic base compositions:
  `1` Base only, `2` Age, `3` Age + Trails, and `4` Trails. These preserve
  Refractory; `5` toggles it as an orthogonal modifier without changing Age or
  Trails.
- Global Visual randomization may update Refractory as part of one coherent
  family; dedicated layer randomizers remain available.
- The remembered family strategy and reusable layer colors are randomizer-owned
  generation context, not instrument or snapshot state. Each instrument owns
  its context independently. Applying a same-instrument snapshot preserves the
  current strategy and rebases all three remembered layer color sets from the
  restored gradients and Background; applying one instrument's snapshot must
  not affect the other's context. Internal code uses generation-context naming,
  while the current `Active visual style` UI label remains unchanged.
- Dedicated 2D layer randomizers preserve Mono and own only their layer's
  appearance/timing. Echo-based Trails generate as loops unless an explicit
  timing lock preserves the current value. The 2D Refractory choices are
  contextual Flow, Fade, and Stain; the deferred Volume randomizer keeps its
  current contract until the Volume phase.
- Snapshots support only their current schema version. Schema changes reject
  old snapshots instead of adding migrations or legacy aliases.
- Mono/Alive is an independent 2D user visibility control outside the
  Age/Refractory/Trails composition model. Age takes precedence for living
  cells, so Age remains visible when Alive is off.
- Glow is a supported 2D post-effect sourced only by the displayed living-cell
  treatment: Age when enabled, otherwise Alive color. Refractory and Trails
  are never Glow sources; Glow and Persistence remain independent of visual
  presets and randomizers.
- The detailed Visual Editor groups Glow and Persistence in an `Effects`
  section. Compact Visual intentionally exposes neither effect.

## Phase 1: State And Naming

Implementation and browser smoke verification are complete. The 2D
compositional state and naming path passed snapshot and browser regression
checks at commit `3fee180`.

- [x] Replace 2D `shadingMode` with explicit layer flags and add Trails onset.
- [x] Rename decay-phase state, actions, constants, gradients, brush fields,
  and UI copy to Trails without changing the packed `G+B` encoding.
- [x] Rename screen-space trail state, controls, and shader terminology to
  Persistence.
- [x] Remove mode-specific living colors in favor of one Mono color plus the
  optional Age layer.

Snapshot schema v3 landed with Phase 1 because these state names are
serialized. It rejects older schemas and materializes current-version partial
imports from instrument defaults; Phase 5 still owns the broader persistence
and presentation work.

## Phase 2: Simulation And Rendering

Implementation and browser smoke verification are complete. The 2D engine
passed first-step, layer-composition, Trails-onset, Refractory-priority,
Persistence, Glow, and console/WebGL regression checks at commit `3fee180`.

- [x] Support Trails advancing at death or only after `R` reaches zero. Keep
  seeds, brushes, direct mutations, loops, and phase continuity aligned.
- [x] Replace the 2D display-mode branch with independent layer uniforms and
  the fixed composition order. Preserve lineage, glow, planet, and preview
  behavior.
- [x] Make Persistence a post-composition effect instead of disabling it for
  particular layer combinations.

## Phase 3: Controls And Commands

- [x] Replace shading selectors with compact Age, Refractory, and Trails
  toggles and matching customization sections. Keep Background and Mono as
  base controls.
- [x] Make layer presets and brush/seed helpers enable only their target layer
  without disabling other layers.
- [x] Keep `1–4` as deterministic Base/Age/Age + Trails/Trails composition
  shortcuts that preserve Refractory, and use `5` to toggle Refractory over
  the selected base.
- [x] Update console output, snapshot summaries, labels, and accessibility
  text to the new terminology.

Phase 3 implementation and static review completed here; its manual browser
coverage was completed in Phase 7.

## Phase 4: Families, Randomization, And Locks

Family generation, composition randomization, and the dedicated layer
randomizers are implemented and have passed static review. The latest
follow-up keeps Mono outside dedicated layer randomization, makes Echo loop
consistently, and derives 2D Refractory Flow, Fade, and Stain from the retained
visual context. Volume temporarily retained its earlier randomizer contract at
this stage; Phase 6 replaced that bridge with the shared layer contract. Active
visual style now supports targeted regeneration of one layer against the
current visual generation context. Exact per-layer appearance locks are
intentionally deferred because retaining an arbitrary gradient while changing
the family strategy would produce constrained cross-strategy hybrids. Formal
browser coverage was completed in Phase 7.

- [x] Generate Background, Mono, Age, Refractory, and Trails from one visual
  family, including disabled layers. Reuse the existing gradient generators
  behind the family boundary.
- [x] Randomize layer composition independently, respect the composition lock,
  and exclude unavailable Refractory results for C2 rules.
- [x] Add dedicated Age, Refractory, and Trails appearance randomizers while
  retaining the existing timing locks. Active visual style can regenerate one
  layer against the current visual generation context without changing the
  other layers.
- [ ] **Deferred:** Add exact per-layer appearance/layer locks. Revisit only
  with an explicit contract for applying a newly selected family strategy
  around a locked gradient from a different strategy.
- [x] Preserve Any/Structured and lineage-tonal behavior.

## Phase 5: Visual Presets And 2D Persistence

The supported Glow field rename raised the shared snapshot envelope to version
5. Older snapshots are rejected; Volume uses the same versioned envelope but
retains its unchanged payload shape without Glow fields.
When Alive and all three visual layers are disabled, the compact Visual
section exposes a status explanation and both expanded control surfaces offer
a direct action to restore the Alive color.

- [x] Add complete family-level 2D Visual presets with strategy provenance,
  preset-owned composition and Trails onset, and complete retained data for
  disabled layers. Keep Glow and Persistence independent of presets.
- [x] Keep defaults, saved/clipboard snapshots, randomizer persistence, and
  snapshot presentation aligned with profiles, locks, onset, and Persistence.
- [x] Bump the snapshot version for schema changes and reject older or
  mismatched snapshots without migration. (Phase 6 later raised the shared
  schema from version 5 to version 6.)
- [x] Ensure live state and newly captured snapshots use only the
  compositional model.

Phase 5 implementation and static review completed against schema version 5;
Phase 6 later raised the shared schema to version 6. A successful 2D snapshot
application preserves the current
visual generation family strategy while rebasing remembered Age, Refractory,
and Trails colors from the applied gradients and Background. Snapshot previews
and details now present the complete compositional profile, while obsolete 2D
randomizer persistence aliases have been removed. Manual browser coverage was
completed in Phase 7.

## Phase 6: Volume Port

The first pass is a faithful port of the settled 2D composition and lifecycle
contract. It intentionally does not tune Trails frequency, lifetime, size, or
transparency for Volume; those decisions require visual and performance testing
against an exact baseline.

- [x] Replace `VolumeColorMode` with Age, Refractory, and Trails layer flags,
  independent Alive color visibility, the shared composition lock, and
  matching shortcuts and controls. Do not add Volume layer locks ahead of a
  settled 2D lock contract.
- [x] Convert Volume `G+B` to the tagged Age/Trails contract. Advance Trails
  at death or after refractory release and align seed and mutation passes.
- [x] Extend voxel visibility and shading for Trails and the shared layer
  priority. Held terminal Trails remain visible at their terminal color;
  preserve lineage, living-cell Age sizing, full-size Refractory/Trails,
  lighting, bounds, and seed preview behavior.
- [x] Reuse the visual-family and layer-randomization paths for all Volume
  layers and family presets, including unavailable-Refractory handling for C2
  rules. Keep the initial composition weights identical to 2D.
- [x] Update Volume snapshots and randomizer persistence to layer compositions,
  bumping their schema version without migrating older snapshots.

Phase 6 outcome: Volume now uses the shared tagged Age/Trails phase contract,
compositional visual state, family and layer randomizers, and family presets.
Snapshots use schema version 6 and reject older versions; Volume randomizer
preferences use the current version-3 whitelist. Static diagnostics, lint, and
build pass. Manual testing confirmed the 1:1 Trails behavior and stable dense
Volume performance after restoring the refractory simulation fast path,
clipping hidden instances before rasterization, and traversing instances from
the camera-facing corner. The complete verification matrix was completed in
Phase 7.

## Phase 7: Verification And Cleanup

- [x] Verify all eight layer combinations, both Trails onsets, C2/C3+ rules,
  shortcuts, existing randomizer locks, Active visual style behavior, family
  coherence, and snapshot validation in both instruments.
- [x] Regression-test 2D lineage/glow/Persistence/planet behavior and Volume
  lineage/sizing/lighting/preview/voxel visibility.
- [x] Remove obsolete mode enums, selectors, branches, uniforms, mode-specific
  living colors, visual-only Decay names, and superseded generators. Retain
  old names only where they are real rule terminology.
- [x] Update visual architecture documentation, run `npm run lint`,
  `npm run build`, `git diff --check`, and complete the final browser pass.

A pre-verification cleanup audit confirmed that no live shading-mode, Volume
color-mode, or visual Decay paths remain. Gradient distribution APIs now use
one name across all layers. Visual presets now have two explicit roles: internal
startup profiles supply appearance and generation context without changing
composition or Trails onset, while one flat set of complete presets serves the
user-facing Visual controls. The old preset adapters and standalone gradient
source data were removed. The runtime matrix and final architecture
documentation were completed in the final verification pass below.

Phase 7 verification completed on 2026-09-18 against the user-owned local
server. Paused C12 2D and C10/C12 Volume `48³` fixtures rendered all layer
recipes, fresh-seed Trails-onset comparisons, phase continuity, terminal holds,
and looped Trails without console/WebGL errors; C2 visibly retained no
Refractory cells. Presets, family randomization, lineages, 2D Glow plus
Persistence, planet output, Volume sizing/bounds, and snapshot validation were
also exercised. Browser clipboard isolation was worked around through the CA
Console `snapshot.set` path; version-5, unknown-key, and incomplete nested
imports produced explicit errors. The current visual architecture is recorded
in `src/visual/README.md`. Final lint, production build, and whitespace checks
passed; the Vite build emitted only its existing chunk-size advisory.

## Exit Condition

Every current visual can be reproduced through layers, complete coherent
families survive layer toggling, randomization and the current composition and
timing locks work as intended, and both instruments support immediate and
sequential Age/Refractory/Trails lifecycles without legacy mode paths.

## Deferred

- Exact per-layer appearance/layer locks during family generation. Active
  visual style is the current targeted alternative; reconsider locks only with
  defined cross-strategy behavior for retained gradients.
- Blended Refractory/Trails composition and per-layer activation pins. These
  remain unimplemented: Refractory still replaces Trails where both apply, and
  only the shared composition lock can pin layer activation during
  randomization.
- Simultaneous immediate and post-refractory trail clocks. This remains
  unimplemented: one tagged Trails phase follows the single selected onset.
- Volume-specific Trails density policy, including randomizer weights, preferred
  onset, length ranges, sizing, dissolve, transparency, or explicit expiry.
  Revisit only after the faithful port is visually and performance tested;
  expiry must be a new state rule, never inferred from a held terminal color.

## Separate Randomizer Configuration Refactor (2026-09-14)

Major Visual, Rule, and Seed roll weights/chances now live in the typed
`src/constants/randomizerConfig.ts`, with separate 2D and Volume entries.
Initial probabilities remain unchanged, including Mono/base-only and uniform
Seed preset selection with its existing catalog-size bias. Shared weighted
selection accepts relative weights and rejects invalid or zero-total eligible
pools. Locks, eligibility, fallbacks, state-count ranges, and generation remain
in their existing subsystems; developer tuning does not enter state or storage.
See `src/state/randomizer/README.md` for the tuning contract.

Implementation checks passed: 11,800 captured output/random-draw comparisons,
targeted eligibility and instrument-separation probes, lint, and build. Vite
reported a large-chunk warning. Review fixed config-only onset tuning's type
error and weighted-selection underflow for subnormal totals; focused regression
checks, baseline comparisons, lint, and build pass. This refactor did not by
itself complete Phase 7 browser verification; the final matrix is recorded
above. Deferred Volume tuning remains outside this milestone.
