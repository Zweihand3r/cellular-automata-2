# Milestone: Compositional Visual Profiles

Status: **Active**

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
- Keep Trails onset independent of layer visibility: `At death` preserves the
  current overlap; `After refractory` produces Age -> Refractory -> Trails.
- A composition lock preserves all layer toggles and Trails onset during
  randomization; manual layer and recipe controls remain available. Layer
  appearance locks protect colors/gradients; timing locks remain separate.
  Disabled layers retain full appearance data.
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
- Dedicated 2D layer randomizers preserve Mono and own only their layer's
  appearance/timing. Echo-based Trails generate as loops unless an explicit
  timing lock preserves the current value. The 2D Refractory choices are
  contextual Flow, Fade, and Stain; the deferred Volume randomizer keeps its
  current contract until the Volume phase.
- Snapshots support only their current schema version. Schema changes reject
  old snapshots instead of adding migrations or legacy aliases.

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

Phase 3 implementation and static review are complete; manual browser
verification remains pending.

## Phase 4: Families, Randomization, And Locks

Family generation, composition randomization, and the dedicated layer
randomizers are implemented and have passed static review. The latest
follow-up keeps Mono outside dedicated layer randomization, makes Echo loop
consistently, and derives 2D Refractory Flow, Fade, and Stain from the retained
visual context. Volume intentionally keeps its existing Flow/Echo/Stain
contract. Per-layer appearance locks and browser verification remain pending.

- [x] Generate Background, Mono, Age, Refractory, and Trails from one visual
  family, including disabled layers. Reuse the existing gradient generators
  behind the family boundary.
- [x] Randomize layer composition independently, respect the composition lock,
  and exclude unavailable Refractory results for C2 rules.
- [x] Add dedicated Age, Refractory, and Trails appearance randomizers while
  retaining the existing timing locks.
- [ ] Add per-layer appearance locks and treat locked colors/gradients as
  family anchors during family generation.
- [x] Preserve Any/Structured and lineage-tonal behavior.

## Phase 5: 2D Persistence

- [ ] Keep defaults, saved/clipboard snapshots, randomizer persistence, and
  snapshot presentation aligned with profiles, locks, onset, and Persistence.
- [ ] Bump the snapshot version for schema changes and reject older or
  mismatched snapshots without migration.
- [ ] Ensure live state and newly captured snapshots use only the
  compositional model.

## Phase 6: Volume Port

- [ ] Replace `VolumeColorMode` with Age, Refractory, and Trails layer flags,
  the shared composition lock, layer appearance locks, and matching shortcuts
  and controls.
- [ ] Convert Volume `G+B` to the tagged Age/Trails contract. Advance Trails
  at death or after refractory release and align seed and mutation passes.
- [ ] Extend voxel visibility and shading for Trails and the shared layer
  priority. Completed non-looping Trails must not leave invisible occluding
  voxels; preserve lineage, sizing, lighting, and seed preview behavior.
- [ ] Reuse the visual-family and layer-randomization paths for all Volume
  layers, including unavailable-Refractory handling for C2 rules.
- [ ] Update Volume snapshots and randomizer persistence to layer compositions,
  bumping their schema version without migrating older snapshots.

## Phase 7: Verification And Cleanup

- [ ] Verify all eight layer combinations, both Trails onsets, C2/C3+ rules,
  shortcuts, randomizer locks, family coherence, and snapshot validation in
  both instruments.
- [ ] Regression-test 2D lineage/glow/Persistence/planet behavior and Volume
  lineage/sizing/lighting/preview/voxel visibility.
- [ ] Remove obsolete mode enums, selectors, branches, uniforms, mode-specific
  living colors, visual-only Decay names, and superseded generators. Retain
  old names only where they are real rule terminology.
- [ ] Update visual architecture documentation, run `npm run lint`,
  `npm run build`, `git diff --check`, and complete the final browser pass.

## Exit Condition

Every current visual can be reproduced through layers, complete coherent
families survive layer toggling, randomization and locks work at composition
and appearance levels, and both instruments support immediate and sequential
Age/Refractory/Trails lifecycles without legacy mode paths.

## Deferred

- Blended Refractory/Trails composition and per-layer activation pins.
- Simultaneous immediate and post-refractory trail clocks.
