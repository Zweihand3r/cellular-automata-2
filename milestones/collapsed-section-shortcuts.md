# Collapsed Section Shortcuts Milestone Archive

This document preserves the completed implementation plan for collapsed
section shortcuts. It is retained as UI architecture and interaction context;
Git history remains the source of detailed implementation chronology.

## Epic: Collapsed Section Shortcuts

Status: **Complete**

Goal: make the most important instrument controls usable from collapsed section
headers while keeping expanded sections as the complete editors. Support both
2D and 3D instruments without forcing identical controls where their behavior
differs.

### Working Rules

- Implement one phase at a time and stop for user validation.
- After each phase, run `npm run lint`, `npm run build`, and `git diff --check`.
- Report the phase's short manual checklist after implementation.
- Keep headers one row high at the 300px desktop panel width.
- Portal every menu and popover through the existing anchored-popover path.
- Preserve existing direct-change, randomizer-lock, seed-apply, and snapshot
  semantics.
- Keep generic controls store-free under `components/ui`; keep feature behavior
  under `components/domain` or the connected section.
- Do not add shortcuts to Snapshots or Settings unless regression fixes are
  required.

## Phase 1: Header And Popover Primitives

- [x] Add one ordered `controls` API to `CollapsibleSection` and
  `SectionHeading`. Render custom controls and icon actions together in one
  right-aligned animated toolbar without nested buttons.
- [x] Add a generic toolbar popover trigger using `ToolbarButton`,
  `useAnchoredPopover`, `PopoverSurface`, and a body portal.
- [x] Add a reusable toolbar slider popover with formatted output and optional
  commit-on-release behavior.
- [x] Add a compact toolbar select: 26px high, content-sized, width-capped,
  ellipsized trigger, full menu labels, and full accessible labeling.
- [x] Give open popovers/selects a visible active state. Preserve Escape,
  outside-click dismissal, keyboard operation, and focus restoration.

Manual check:

- Header title still collapses; toolbar controls do not.
- Popovers remain visible at every panel edge.
- Tab, Enter, arrows, and Escape behave correctly.

## Phase 2: Simulation, Randomizer, And Grid

- [x] Simulation 2D/3D: add a Speed toolbar slider; keep Play and Step.
- [x] Randomizer 2D/3D: add an `Any` / `Structured` toolbar select; keep both
  randomize actions.
- [x] Grid 2D: add Cell size slider and `Manual` / `Odd` / `Even` resolution
  select; keep Wrap. Leave Zoom expanded because mouse-wheel zoom is available.
- [x] Grid 3D: add Resolution slider, `Cube` / `Sphere` select, and keep Wrap.
  Resolution must use draft state and rebuild only when committed.
- [x] Leave 3D voxel fill and age sizing expanded in this phase.

Manual check:

- Every new control works while its section is collapsed in 2D and 3D.
- 3D resolution changes only after release or keyboard commit.
- No header clips or wraps at desktop and mobile widths.

## Phase 3: Rule Shortcuts

- [x] Rule 2D: add the current-neighborhood preset select where presets apply.
- [x] Rule 2D: add a short neighborhood select using `VN4`, `M8`, `VN12`, and
  `M24`; reuse the existing neighborhood-selection and rule-matching paths.
- [x] Rule 3D: add the current-neighborhood preset select and `VN6` / `M26`
  neighborhood select.
- [x] Keep 3D state count in the expanded Rule editor; changing `C` alone is
  not valuable enough to justify permanent header width.
- [x] Keep Randomize and Lock actions in both headers. Show `Custom` when no
  preset matches and cap arbitrary preset-name width.

Manual check:

- Preset and neighborhood changes work while collapsed.
- Neighborhood edits remain independent of randomizer strategy choices.
- Both Rule headers remain one line with Randomize and Lock visible.

## Phase 4: Seed Shortcuts

- [x] Replace separate Apply and Reroll header buttons with one Sprout action.
  Reroll stochastic seeds; reapply deterministic seeds. Use the same named
  behavior as the global toolbar and expose the active behavior in its label.
- [x] Add a compact seed-pattern select for Noise, Lines/Planes, Lattice,
  Shape, and Image where supported.
- [x] Add a toolbar-only preset dialog beside the mode select. Show area
  shortcuts first and only the current pattern's presets below them. Area
  changes keep the dialog open; choosing a preset closes it and restores focus
  for keyboard activation.
- [x] Preserve immediate apply behavior for compact pattern and preset changes.
- [x] Hide the preset button where no presets apply. Keep Randomize and Lock.

Manual check:

- Deterministic Sprout reapplies; stochastic Sprout produces a new seed.
- Pattern and preset changes immediately update the 2D grid or 3D volume.
- Image mode and conditional preset visibility remain correct.
- Area shortcuts apply without closing the preset dialog; a preset closes it.

## Phase 5: Visual Shortcuts

- [x] Replace the cycle-mode button with a compact text mode select.
- [x] 2D modes: `Mono`, `Age`, `Lifecycle`, and `Decay`.
- [x] 3D modes: `Mono`, `Age`, `Lifecycle`, and `Refractory`.
- [x] Defer Age/Decay length and loop shortcuts. These are global instrument
  configuration and will move into a dedicated section in a later milestone.
- [x] Keep background and color pickers expanded to avoid nested popovers in
  this pass. Keep Randomize and Lock.

Manual check:

- Mode selection works collapsed and preserves live phase continuity.
- Expanded visual controls remain unchanged.

## Phase 6: Lineages And Draw

- [x] Lineages 2D/3D: add a selected-lineage swatch menu and Tint strength
  slider when editable lineages are available.
- [x] Keep current lineage-visibility and 2D death-lineage toggles.
- [x] Do not promote the tonal-gradient link; it remains expanded.
- [x] Do not show editable-lineage shortcuts for image hue-saturation encoding.
- [x] Draw 2D: keep Brush enable; add Size slider, shape menu, and a Continuous
  toggle whose off state is Stroke.
- [x] Remove Preview from the Draw header but retain it in expanded controls.
  Selecting Custom must continue to open Brush Designer.

Manual check:

- Selected lineage affects brush additions and selected-lineage seed stamping.
- Tint, brush size, shape, and application mode work while collapsed.
- Hue-saturation lineage mode and Custom brush routing remain correct.

## Phase 7: Planet, Camera, And Final Regression

- [x] Planet: add Sphere/Map projection control and Spin slider. Keep Atmosphere
  and Detail expanded.
- [x] Camera 3D: add Reset. In Orbit show Auto rotate; in Fly show the Speed
  slider. Camera mode remains available from the global toolbar.
- [x] Verify all conditional controls animate in and out without changing row
  height or displacing required actions.
- [x] Check floating, docked, 300px desktop, and full-width mobile panels in
  both instruments.

Manual check:

- Planet projection/spin and context-sensitive Camera controls work collapsed.
- Every section header remains readable with no clipping or overlap.
- Existing expanded controls, global toolbar actions, and panel scrolling still
  behave normally.

### Exit Condition

The primary live controls for every 2D and 3D section are usable from a single
collapsed row, all detailed controls remain available when expanded, and the
panel stays stable and keyboard-accessible across supported layouts.
