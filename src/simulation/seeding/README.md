# Seeding and pattern generation

Seeding converts configuration into cell data. It is mask-oriented: whole-grid
seeds, local procedural brushes, fixed patterns, and previews reuse generation
logic. [seedTypes.ts](seedTypes.ts) defines the discriminated `SeedSource`:
procedural pattern, image, or fixed pattern. Native Volume generation lives in
[volume/seeding](../volume/seeding/), sharing parameters and helpers where
semantics agree.

## Extension points

| Module | Responsibility |
| --- | --- |
| [seedPatterns.ts](seedPatterns.ts), [patterns/seedPatternModule.ts](patterns/seedPatternModule.ts) | Procedural definitions, parameter visibility, cell evaluation, lineage-slot evaluation |
| [seedParameters.ts](seedParameters.ts), [seedRegion.ts](seedRegion.ts) | Parameter validation, centered cell-space bounds, grid reconciliation |
| [seedData.ts](seedData.ts), [seedAgeStamp.ts](seedAgeStamp.ts), [seedPhase.ts](seedPhase.ts) | Procedural cell packing and initial Age |
| [seedLineages.ts](seedLineages.ts) | Seed lineage assignment and applied encoding selection |
| [seedPresets.ts](seedPresets.ts), [seedPresetRandomizer.ts](seedPresetRandomizer.ts) | Composable presets and parameter rolls |
| [imageSeedAsset.ts](imageSeedAsset.ts), [imageSeedData.ts](imageSeedData.ts) | Image lifetime, fitting, mask interpretation, brightness-age/hue conversion |
| [fixedPatternSeedData.ts](fixedPatternSeedData.ts) | Fixed source states and placement converted to shared engine bytes |

To add a procedural mode, extend the typed pattern IDs and provide its
`SeedPatternModule`: definition, bounds-dependent parameters, cell test, and
lineage-slot test. Add the ID to the snapshot codec's seed and custom-brush
enums (an additive change) and to `seed.presetWeightByPattern`. Shared
smooth and fractal noise live in [patterns/seedNoise.ts](patterns/seedNoise.ts). Register it in `seedPatterns.ts`; extend existing presets,
controls, and randomizer weights only where applicable. Reuse shared math and
RNG helpers. [Brush masks](../brush/README.md) evaluate these same modules over
brush-sized local bounds.

2D procedural families are Noise, Lines, Lattice, Shape, Spokes, and Contours.

Contours cuts three-octave smooth noise from the seed value into Levels bands
and fills Width percent of each from its lower edge: thin topographic lines
at low widths, filled meandering bands near half.

Shape and Spokes take Warp ([patterns/seedWarp.ts](patterns/seedWarp.ts)).
When Warp is on, smooth noise from the seed value shifts each cell across its
band by up to Amount percent of the region's shorter side, with features Size
percent across, so ellipses become blobs, bullseyes tree rings, frames
membranes, and spirals wavy coils. Off draws the pattern unchanged and keeps
Amount and Size. Shape shifts each cell's distance from the edge and first
shrinks by the warp amount, so outward bulges stay inside the region; Spokes
shifts phase sideways, tapering off near the centre. Shifting across bands,
not moving coordinates, keeps band widths; where the warp changes faster than
a cell per cell, a warped cell also counts when a band edge or ray passes
between it and its right or lower neighbour, so one-cell bands stay unbroken.
Shape lineages follow the unwarped shape; Spokes lineages follow the warped
spokes. Warp noise for the last region is cached by seed value, Size, and
region sides, and the seed value's hash is kept between cells, so redraws stay
quick. A warped Shape or Spokes depends on the seed value, so seed-value
controls and rerolls follow `isSeedPatternStochastic` (the module's
`isStochastic`), not the static `stochastic` flag. A Warp group draws the
switch, Amount, and Size (an Off/On row with a new-warp button and a settings
popover in the Seed section; a switch, both sliders, and the seed value in the
Designer), so pattern parameter lists leave them out. Brushes leave Warp out.

Contours presets and the warped presets (Blob, Tree Rings, Membrane, Wavy
Spiral, Tendrils) roll like any other: Random and Corona's any-preset seeds
draw from the whole catalogue, and Organic, Islands, and Waves list theirs.

Spokes offers Cells and Proportional width modes; signed Twist bends either
into spirals (zero gives straight spokes). Cells measures Thickness in cells.
Proportional measures Thickness as the filled percentage of each angular repeat:
50% gives equal spoke and gap widths at every radius, including twisted patterns.
Twist is angular-pattern cycles per shorter region side, matching the region
selector's phase convention. Rotation turns the entire pattern counterclockwise
in degrees, independently of spoke count. Starburst, Spiral, Counter Spiral, and
Single Coil keep thin cell-width rays. Pinwheel, Twin Spiral, Broad Spokes, and
Broad Spiral use 50% proportional width. Both width modes share region bounds,
Age/lineage packing, Designer, and custom-brush paths. Width mode is the lockable variant;
randomizer mutations adjust only its active width control. Omitted width mode
defaults to Cells, preserving the existing dynamic-parameter snapshot meaning.

## Reproducibility and application

Stochastic modes expose an editable/rerollable seed value; deterministic modes
hide irrelevant seed controls. Use [seedRandom.ts](seedRandom.ts) and existing
coordinate-based generation so previews and applied data agree.
Regions use cell dimensions and offsets from centered placement, resolved by
`resolveSeedBounds`. Clamp parameters against the resolved region dimensions,
not arbitrary viewport pixels.

[seedSlice.ts](../../state/instrument/seedSlice.ts) separates configuration
selection from application. Custom mode/parameter edits alone do not write the
grid. Explicit Apply, presets, and compact controls may apply immediately through
the existing actions. Sprout rerolls stochastic sources and reapplies
deterministic, image, or fixed sources. Noise and Smooth noise age stamps
also take their ages from the seed value, so `isSeedStochastic` (pattern or
seeded age stamp) decides rerolls and the reroll button, and fixed sources take
a new seed value only for seeded stamps; Volume's `isVolumeSeedStochastic`
matches. Shuffle invokes broader instrument randomization.

## Age stamps

An age stamp gives procedural and fixed seeds a starting Age across the region
(or pattern footprint), each mode a 0-1 progress mapped from newborn (one Age
step) to fully aged:

- None, or Noise (saved as `random`): per cell from the seed value, as the
  Noise seed mode at Scale 1.
- Smooth noise (`smooth-noise`): value noise from the seed value, features a
  quarter of the area's shorter side (3D noise in Volume).
- Horizontal, Vertical, Diagonal, and Radial ramps across the area.
- Angular: a turn around the area's centre (around the vertical axis in
  Volume).
- Follow mode (saved as `pattern`): the seed mode's lineage-slot evaluation
  over eight steps, so each band, ring, spoke, contour level, or noise level
  gets its own age, cycling every eight; fixed patterns step by placed copy.

[seedAgeStamp.ts](seedAgeStamp.ts) owns it and Volume's
[volumeSeedAgeStamp.ts](../volume/seeding/volumeSeedAgeStamp.ts) shares its
ramp shaping. The ramp (`seedAgeStampRamp`, beside `seedAgeStampMode` in both
stores) applies Reverse, then Repeats (each repeat restarts at newborn, so a
looped Age wraps seamlessly), then Range (the percentage of the Age span
covered). The default ramp leaves progress unchanged. Noise has no direction,
so only Range changes it and its controls drop Reverse and Repeats; Noise and
Smooth noise show the seed value (shared with stochastic patterns). The
randomizer rolls the ramp to suit the Age loop and its lock covers the ramp
(see [randomizer](../../state/randomizer/README.md#seed-weights-and-locks)).
Image seeds use brightness-age instead.

Source application replaces the grid. Use shared
[state/phase packing](../README.md), configured Age stamps, and applied lineage
encoding. Inversion and direct mutations must remain consistent with this
contract. Grid changes reconcile regions and parameters as described under
[grid and viewport](../engine/README.md#grid-and-viewport).

## Fixed patterns and images

Load fixed payloads before activating synchronous mask readers. Shared
[fixedPattern.ts](../patterns/fixedPattern.ts) owns D4 transforms, footprints,
clipping, and single/repeated placement. Preserve refractory source states for
whole-grid seeds: state 1 is alive; standard Generations source state k maps
to documented countdown C-k. Different target state counts remap its remaining
countdown progress across the target range; C2 removes refractory cells.
Catalogue rule application is explicit and undoable. See [patterns](../patterns/README.md).

Image masks support luminance/alpha, fit policies, and binary, brightness-age,
or hue interpretation. Hue-saturation lineage decoding belongs to generated
shader variants, not the default display path. Keep configured preview images
separate from the source already applied to live cells. The engine hook retains
needed image assets and disposes retired bitmaps only after all source
references release them.

## Preview boundary

Seed Designer pauses on entry and restores prior playback on exit. Its edits
update preview data; Apply commits through the normal seed path. Age/Refractory
inspection is diagnostic, separate from the live visual composition.
Preview targets never replace or mutate the live ping-pong textures.

In spatial display, Designer uses an independent flat inspector and transient
viewport without changing display/form. It replaces scene drawing and releases
scene camera input while open. Exports omit the inspector. Preview rendering
uses [SeedPreviewPass.ts](../engine/core/SeedPreviewPass.ts); local brush and
selection overlays share the engine's broader preview infrastructure.
