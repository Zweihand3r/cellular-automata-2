# 2D Generations Rules With Tagged Decay

## Epic: Multistate 2D Rules Without Losing Visual Decay

Status: **In progress**

Goal: add Generations-style state count `C` to the existing 2D rule system
while preserving independent age and visual-decay behavior. Free the
intermediate `R` bytes for refractory rule states by moving the age/decay
identity into the packed `G+B` value.

The implementation must preserve the current visual instrument contract:
age applies while a cell is alive, decay can remain visible and loop after the
cell becomes rule-dead, lineage may remain visible through decay, and visual
mode changes do not reset either phase.

## Why The State Format Must Change

The current 2D texture uses `R = 0` for empty, `R = 1` for decaying, and
`R = 255` for alive. Commit `897317e` introduced that explicit decaying state
because the earlier implicit test, "dead and `G+B > 0` means decaying," failed
when looped decay wrapped through phase zero. Once phase became zero, the next
step treated the cell as permanently empty and stopped its loop.

Generations rules need the intermediate `R` values for a refractory countdown.
The replacement encoding must therefore keep decay identity explicit even at
decay phase zero. A tagged 16-bit `G+B` value provides that identity without
adding another texture or displacing lineage.

## Target State Contract

The 2D state texture remains unsigned-byte RGBA:

| Storage | Meaning |
| --- | --- |
| `R = 255` | alive |
| `R = 1..254` | refractory countdown state |
| `R = 0` | rule-empty and eligible for birth |
| `G+B = 0..32767` | tagged age with a 15-bit normalized payload |
| `G+B = 32768..65535` | tagged decay with a 15-bit normalized payload |
| `A` | lineage data using the current encoding |

The most significant bit of the combined `G+B` value is the lifecycle tag:
lower half means age and upper half means decay. Both ranges include payload
phase zero, so `packDecay(0)` remains explicitly decaying and cannot collapse
to the empty representation at a loop boundary.

### Required Invariants

- Only exact byte `255` is alive, counts as a neighbour, and follows survival.
- Only exact byte `0` is eligible for birth.
- Bytes `1..254` are refractory, do not count as neighbours, cannot survive,
  and cannot be born.
- `C2` has no refractory states. A failed survivor becomes `R = 0` immediately
  but retains tagged decay in `G+B`.
- For `C3+`, a failed survivor enters `R = C - 2` and counts down to zero.
- Decay advances independently while `R` is refractory or empty.
- A birth replaces tagged decay with tagged age and starts at one age step.
- A surviving cell retains its lineage and advances tagged age.
- A death starts tagged decay and preserves or clears death lineage according
  to the existing lineage setting.
- A brush erase and explicit clear write zero to all channels.
- Seeds, brush additions, inversion additions, and other direct live-cell
  writers emit `R = 255` with tagged age, never tagged decay.
- Changing visual mode preserves `R`, the lifecycle tag, phase payload, and
  lineage.
- The volume instrument keeps its existing full 16-bit age encoding. Tagged
  phase helpers are 2D-specific unless a genuinely shared abstraction can
  preserve both contracts clearly.

## Transition Semantics

Each 2D simulation step must implement the following behavior:

| Previous state | Rule result | Next `R` | Next `G+B` |
| --- | --- | --- | --- |
| alive | survives | `255` | next tagged age |
| alive | fails survival under `C2` | `0` | first tagged decay step |
| alive | fails survival under `C3+` | `C - 2` | first tagged decay step |
| refractory | always refractory progression | clamped previous state minus one | next tagged decay |
| empty with decay | born | `255` | first tagged age step |
| empty with decay | not born | `0` | next tagged decay |
| empty without decay | born | `255` | first tagged age step |
| empty without decay | not born | `0` | zero phase and cleared death lineage |

Refractory duration and visual decay duration are deliberately independent.
A cell may reach `R = 0` and become birth-eligible while its visual decay keeps
running. A later birth replaces that decay with a new live age.

## Scope Boundaries

- Preserve the existing unsigned-byte render targets and two-target ping-pong
  simulation. Do not add another state texture.
- Preserve `A` for lineage; do not move lifecycle or refractory data into it.
- Preserve all existing 2D rules as `C2` unless a new multistate preset is
  explicitly added.
- Keep the existing Mono, Age, Lifecycle, and Decay modes behaving as they do
  now. Refractory-specific 2D shading is a separate future visual feature.
- Do not copy the volume shader wholesale. Reuse its exact-state and state-count
  semantics while retaining the 2D engine's independent visual decay.
- Do not migrate an in-memory texture created by older application code. Live
  GPU state is not persisted; a reload/reseed establishes the new format.
- Keep old 2D snapshots compatible by interpreting a missing state count as
  `C2`.
- Do not add dependencies.

## Working Rules

- Implement one phase at a time and keep the app runnable at each exit.
- Do not begin multistate rule behavior until tagged C2 behavior has passed its
  looped-decay regression checks.
- Centralize the 2D phase constants and CPU/GLSL packing contract instead of
  duplicating numeric boundaries in each writer.
- Check every state-texture reader and writer during the encoding migration,
  including shader variants selected by lineage strategy and encoding.
- After each implementation phase, run `npm run lint`, `npm run build`, and
  `git diff --check`, followed by the listed browser checks.
- Stop after each phase for user validation before continuing to the next
  state-model increment.

## Phase 1: Tagged Lifecycle Encoding Under C2

Status: **Implementation complete; runtime validation pending**

Purpose: replace the explicit `R = 1` decay marker with the `G+B` lifecycle tag
without changing rule behavior, controls, presets, or visual output. This phase
isolates the render-state migration from Generations logic.

### Implementation

- [x] Add one 2D phase-encoding module that owns the combined-value constants,
  15-bit payload scale, CPU age packing, and reusable GLSL packing/unpacking
  source.
- [x] Provide explicit shader operations for `packAge`, `packDecay`, lifecycle
  tag detection, and normalized payload decoding. Avoid using normalized phase
  zero as an identity sentinel.
- [x] Change the shared 2D cell-state classification from a threshold test to
  exact alive-byte semantics. Keep volume code using its current exact state
  decoding.
- [x] Update the 2D rule-step shader to write only `R = 255` or `R = 0`, derive
  continuing decay from the `G+B` tag, and retain the tag when looped decay
  wraps through zero.
- [x] Update the display shader to select age or decay from the lifecycle tag
  while continuing to use `R = 255` for live/dead composition.
- [x] Update CPU seed packing, image seed packing, brush additions, and canvas
  inversion additions to emit tagged age with one age step or the configured
  age stamp.
- [x] Update seed-preview age decoding to use the 15-bit age payload.
- [x] Audit clear, erase, flip, copy, fit, lineage mutation, glow, trail, and
  preview paths. Preserve state for pure copies and transforms; write all-zero
  state only for intentional removal.
- [x] Keep the 3D volume pack/unpack scale at 65535 and verify that the 2D
  migration does not change volume seed, simulation, or presentation data.
- [x] Confirm that the repository has no test runner suitable for focused codec
  tests. Compile the CPU helper independently and verify representative age
  bytes; retain the deterministic shader checks below as browser validation.

### Completion Checks

- [x] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [x] Age payloads round-trip at phase `0`, one age step, representative middle
  values, and phase `1`.
- [x] Decay payloads round-trip at phase `0`, one decay step, representative
  middle values, and phase `1` without losing the decay tag.
- [x] A looped decay crosses its wrap boundary repeatedly and never disappears
  because its payload equals zero.
- [x] Non-looped decay still reaches and holds its endpoint.
- [x] Existing C2 presets produce the same births, survivals, and immediate
  rebirth eligibility as before the migration.
- [ ] Seeds, age stamps, brush add/erase, inversion, clear, grid transforms,
  lineage deletion, glow, trails, and all four 2D visual modes remain correct.
- [x] Indexed and hue-saturation lineage shader variants compile and retain
  their current live/death behavior.
- [x] Entering and leaving the 3D instrument produces no visual, simulation, or
  WebGL regressions.

### Exit Condition

The 2D instrument runs its existing two-state rules with `R` restricted to
empty/alive and `G+B` carrying unambiguous tagged age or decay. Looped decay is
stable across phase zero, and all current state-texture mutation paths use the
new format.

## Phase 2: Generations Simulation Core

Status: **Blocked by Phase 1**

Purpose: use the freed intermediate `R` bytes for correct Generations
refractory behavior while keeping the existing presentation driven by tagged
age and decay.

### Implementation

- [ ] Add a normalized 2D rule state count with supported range `C2..C256`.
  Extract a small shared state-count helper from the volume implementation only
  where two-dimensional and volume semantics genuinely match.
- [ ] Extend the 2D rule model with `stateCount`. Ensure custom birth/survival
  edits preserve the applied C value and rule matching compares it.
- [ ] Carry state count through the applied neighborhood rule data and engine
  update path to a simulation uniform.
- [ ] Replace all threshold-based neighbour classification in generated 2D
  rule shaders with exact `R = 255` classification.
- [ ] Implement the full transition table above for every supported 2D
  neighborhood and every lineage shader variant.
- [ ] Advance tagged decay on refractory and rule-empty decaying cells. Do not
  use the volume shader's refractory early return if it would freeze or clear
  2D decay.
- [ ] Exclude refractory cells from birth, survival, neighbour counts, and
  lineage inheritance.
- [ ] Preserve death lineage through refractory and later rule-empty decay only
  when the current death-lineage contract requests it.
- [ ] Add an isolated state-count mutation pass, following the existing volume
  pattern, so changing C while paused immediately clamps `R` into the new
  `0..C-2` range without clearing tagged decay or valid lineage.
- [ ] Define inversion over refractory cells explicitly. Treat every non-alive
  cell selected by inversion as a fresh birth, replacing refractory/decay data
  with `R = 255`, tagged initial age, and the selected lineage.
- [ ] Keep clear, erase, and seed application authoritative: they replace any
  refractory state rather than attempting to merge with it.

### Completion Checks

- [ ] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [ ] `C2` remains behaviorally equivalent to Phase 1 for every 2D
  neighborhood and lineage configuration.
- [ ] A `C5` failed survivor follows `255 -> 3 -> 2 -> 1 -> 0` while its tagged
  decay advances every step.
- [ ] Refractory cells never count as living neighbours, satisfy survival, or
  become born before reaching `R = 0`.
- [ ] A rule-empty cell with active decay can be born; the birth atomically
  replaces decay with tagged age.
- [ ] Increasing and decreasing C while paused clamps live refractory state
  immediately without resetting alive age, decay phase, or valid lineage.
- [ ] Looped decay continues across multiple refractory countdowns and after
  the cell reaches rule-empty.
- [ ] All four neighborhood shaders and their lineage-free, indexed-lineage,
  and hue-saturation variants compile without WebGL warnings.

### Exit Condition

The 2D engine can run correct `C2..C256` Generations transitions for every
supported neighborhood while age, decay, and lineage remain continuous and
independent of the refractory countdown.

## Phase 3: Rule Authoring, Presets, And Persistence

Status: **Blocked by Phase 2**

Purpose: expose state count as a coherent part of the 2D rule workflow and make
multistate configurations reproducible without changing established control
organization.

### Implementation

- [ ] Add a 2D States control to the expanded Rule editor. Keep C out of the
  collapsed header, matching the existing 3D shortcut decision.
- [ ] Reuse or extract a store-free rule-state-count view so 2D and 3D wrappers
  share validation and presentation without importing one instrument store
  into the other.
- [ ] Include `C` in 2D `B.../S.../C...` summaries, preset lists, snapshot
  presentation, and the home Rule section.
- [ ] Mark every existing 2D preset explicitly as `C2`; selecting one must
  replace the complete rule, including state count.
- [ ] Add a small researched Moore-8 Generations preset set with source notes.
  Keep presets scoped to compatible neighborhoods rather than projecting
  counts into unrelated neighborhoods.
- [ ] Ensure direct birth/survival edits create a custom rule while preserving
  C. Direct C edits likewise create or identify the correct custom rule.
- [ ] Extend snapshot capture and application with state count. Decode missing
  2D state count as `C2`, validate the supported range, and preserve existing
  snapshot imports. Do not bump the snapshot version solely for a compatible
  optional decode path unless codec constraints require it.
- [ ] Update default snapshots, quick snapshots, clipboard round trips, and CA
  console rule output/input where they expose the complete applied rule.
- [ ] Ensure preset matching includes state count so a multistate rule cannot
  be mislabeled as an otherwise identical C2 preset.
- [ ] Update accessible labels, control summaries, and help text to explain
  that C controls rule-dead refractory states while Decay remains an
  independent visual lifecycle.

### Completion Checks

- [ ] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [ ] The States control edits `C2..C256` and the visible rule notation updates
  immediately.
- [ ] Existing preset selection always restores C2; multistate preset selection
  applies its authored C value.
- [ ] Birth, survival, and state-count edits preserve the other two parts of the
  custom rule.
- [ ] Old 2D snapshots without state count restore as C2.
- [ ] New saved, quick, and clipboard snapshots round-trip multistate rules and
  resolved grid metadata without changing seed, visual, or lineage state.
- [ ] Snapshot lists, tooltips, Rule summaries, and console output distinguish
  rules that differ only by C.
- [ ] Compact, expanded, keyboard, and narrow-screen Rule controls remain
  usable and consistent with the 3D instrument.

### Exit Condition

Users can author, select, inspect, save, restore, and transfer two-state and
multistate 2D rules through the existing Rule and Snapshot workflows.

## Phase 4: Randomization And Final Regression

Status: **Blocked by Phase 3**

Purpose: integrate state count into generative exploration and close the epic
with complete regression coverage across simulation, visuals, mutations, and
instrument switching.

### Implementation

- [ ] Define the 2D rule randomizer's C policy explicitly: preserve C for
  two-state-only archetypes where appropriate, sample researched multistate
  anchors for Generations rolls, and keep C within `2..256`.
- [ ] Extend generated-rule construction so every result carries an explicit
  state count and remains compatible with its selected neighborhood.
- [ ] Keep structured and existing C2 randomizer output behavior stable unless
  a deliberately multistate anchor is selected.
- [ ] Ensure Rule randomizer locks cover the complete applied rule, including
  C, and that Randomize All follows the established lock semantics.
- [ ] Verify quick randomization, the dedicated Randomizer screen, collapsed
  Rule actions, toolbar Shuffle, and the `R` shortcut all use the same rule
  state pathway.
- [ ] Audit CPU and GPU phase constants for duplicate legacy 65535-based 2D
  packing after all features are integrated. Leave intentional 3D full-range
  packing untouched.
- [ ] Update durable architecture notes, including `AGENTS.md` state-channel
  documentation, only after the implementation contract is verified.
- [ ] Perform representative performance checks before and after the change at
  Moore-8 and Moore-24 grids. Treat the added phase-tag arithmetic as
  acceptable only if no meaningful regression appears in normal use.

### Completion Checks

- [ ] `npm run lint`, `npm run build`, and `git diff --check` pass.
- [ ] Rule and full-instrument randomization can produce valid C2 and
  multistate rules without invalid masks or state counts.
- [ ] Rule locks, reset behavior, preset matching, and snapshot capture remain
  coherent after randomization.
- [ ] Long-running looped age and decay remain stable through repeated deaths,
  refractory countdowns, rebirths, visual-mode changes, and rule changes.
- [ ] Seeds, image seeds, age stamps, brush strokes, erasing, inversion, grid
  transforms, lineage mutation, glow, trails, and Planet presentation show no
  format regressions.
- [ ] Both instruments can be entered, run, randomized, reset, and recreated
  repeatedly without stale state, shader errors, or WebGL warnings.
- [ ] Representative Moore-8 and Moore-24 runs show no noticeable performance
  regression attributable to the tagged decode and refractory arithmetic.

### Exit Condition

The complete 2D instrument can author, randomize, persist, and render
Generations rules while retaining reliable independent age and decay. Existing
C2 workflows remain compatible, and the 3D instrument retains its current
state format and behavior.

## Deferred Follow-Ups

These are intentionally outside this epic:

- Add a 2D Refractory visual mode or blend refractory-state color with the
  existing decay gradient.
- Add state-count shortcuts to collapsed headers or the global toolbar.
- Serialize live GPU cell state in snapshots.
- Share one packed-phase format between 2D and 3D; their current needs differ.
- Raise the maximum visual phase length beyond 4096 without first evaluating
  15-bit timing quantization.
