# Visual generation

This directory generates colors, gradients, and coherent visual families for
2D and Volume. Stores orchestrate application and locks; engines render the
results. See [shared lifecycle/composition](../simulation/README.md) and
[2D presentation](../simulation/engine/README.md) for their contracts.

## Entry points

| Module | Responsibility |
| --- | --- |
| [visualFamilyRandomizer.ts](visualFamilyRandomizer.ts) | Complete Background/Alive/Age/Refractory/Trails appearance |
| [visualRecipes.ts](visualRecipes.ts), [visualRecipeGenerator.ts](visualRecipeGenerator.ts) | Visual style recipes, run for full rolls and Active visual style layer rerolls |
| [visualRecipePalette.ts](visualRecipePalette.ts), [visualFamilyColorGenerator.ts](visualFamilyColorGenerator.ts) | Palette anchors, roles, rerolls, and rebuilding from gradients; role colors |
| [visualFamilyRefractoryGenerator.ts](visualFamilyRefractoryGenerator.ts), [refractoryGradientCore.ts](refractoryGradientCore.ts) | Refractory colors consistent with family, state count, and Trails onset |
| [layerGradientRandomizer.ts](layerGradientRandomizer.ts), [layerGradientShapes.ts](layerGradientShapes.ts), [refractoryLayerRandomizer.ts](refractoryLayerRandomizer.ts) | Dedicated layer styles: shared Age/Trails styles and their layouts, and Refractory |
| [ageGradientRandomizer.ts](ageGradientRandomizer.ts), [trailGradientRandomizer.ts](trailGradientRandomizer.ts) | Stop-color shuffles on the current stops |
| [visualGenerationContext.ts](visualGenerationContext.ts), [gradientColorReuse.ts](gradientColorReuse.ts) | Remembered strategy/colors, rebasing, color reuse |
| [flowGradientGenerator.ts](flowGradientGenerator.ts), [pulsingGradientGenerator.ts](pulsingGradientGenerator.ts) (tonal), [gradientDistributionGenerator.ts](gradientDistributionGenerator.ts) | Reusable color paths, topology, and stop distribution |
| [tonalGradientGenerator.ts](tonalGradientGenerator.ts) | 2D indexed-lineage tonal override |
| [phaseLengthScale.ts](phaseLengthScale.ts) | Grid-size scaling for rolled Age/Trails lengths ([rules](../state/randomizer/README.md#visuals-and-ownership)) |
| [livingCellColors.ts](livingCellColors.ts) | Shared living/any-color visibility predicates |

Use [colorUtils](../utilities/colorUtils.ts),
[gradientUtils](../utilities/gradientUtils.ts), and
[paletteUtils](../utilities/paletteUtils.ts) before adding local helper copies.
Configuration/types live in [visualPresets.ts](../constants/visualPresets.ts),
[visualFamilyTypes.ts](../constants/visualFamilyTypes.ts), and
[visualLayers.ts](../constants/visualLayers.ts).

## Profiles, presets, and composition

- [startupVisualProfiles.ts](../constants/startupVisualProfiles.ts) supplies
  internal appearance/strategy profiles.
  [startupVisualProfile.ts](startupVisualProfile.ts) chooses once per application
  session and returns detached gradient data for both instruments. Instrument
  defaults own initial layer composition and Trails onset.
- [visualFamilyPresets.ts](../constants/visualFamilyPresets.ts) supplies
  user-facing complete presets: family strategy, Background/Alive, all three
  layers including disabled ones, composition, and onset. Applying one replaces
  that instrument's generation context. Alive visibility and 2D effects remain
  independent.
- [visualCompositions.ts](../constants/visualCompositions.ts) contains eight
  convenience recipes for three independent booleans. Applying a recipe copies
  flags and any recommended onset; direct toggles preserve onset. Retain
  gradients and timing when layers are disabled.

## Generation and locks

Family generation produces a coherent appearance for every layer. The
family-only action preserves Background, composition, and onset while replacing
family appearance and unlocked timing. Global/Visual randomizers may also pick
composition/onset; C2 filtering removes recipes requiring Refractory.

Each visual style (family strategy) is a recipe in
[visualRecipes.ts](visualRecipes.ts):

- A palette of up to four anchor colors (a to d). Each anchor belongs to Age,
  Trails, or both, has a role (bright, mid, subtle, deep, glow, neon, ash, and
  Divergence's shared color) that sets its saturation and lightness against
  the background, and a hue rule: offsets from another anchor or the
  background's palette hue, or fixed windows (Heatmap only, by choice: every
  other recipe follows the palette's hues).
- Weighted forms, each giving Age and Trails a layer style (variant weights,
  crisp chance, length, loop chance) and a color path built from the anchors.
  Forms can share one length (Polarity, Heatmap) or set Trails' length as a
  ratio of Age's (Tide).
- The Refractory bridge it uses: one of the nine refractory color paths in
  [visualFamilyRefractoryGenerator.ts](visualFamilyRefractoryGenerator.ts),
  named for the style each was made for.

A full roll draws a fresh palette (planned with the strategy, so the store
remembers it) and one form. An Active visual style reroll of one layer runs the
same recipe: it keeps every anchor the layer does not own (shared ones
included), draws the layer's own anchors again away from their previous hues
(back from a kept anchor placed from them, so relations hold), and takes a
fresh form for that layer. The nine original styles keep their ids, layer
roles, loops, lengths, and refractory paths in recipe form; they use soft edges.
Seven newer recipes build on the shared layer styles: Scan (a long single
Streak), Contour (a short crisp Streak drawing birth-time lines), Wake (an Age
Ring trailing the growth front), Afterimage (a far Trails Ring), Terrace (crisp
Rise and Shift), Tide (two Flows whose lengths drift apart), and Ember (a
burn-out in the palette's hue: glow to a deeper shade on Age, that shade to ash
on Trails; fire on warm hues). Their focus weights are in the
[randomizer](../state/randomizer/README.md#visuals-and-ownership).

Each instrument's session-only `VisualGenerationContext` holds its last family
strategy, the style's palette, and reusable colors per layer. Full rolls and
unlinked Active visual style rerolls set the palette; presets, startup looks,
and snapshots rebuild it from each layer's most saturated colors. It is
generation input, excluded from instrument snapshots and persisted randomizer
preferences. Dedicated layer randomizers:

- Change only their target gradient and applicable unlocked timing, preserving
  Alive color and layer activation.
- Generate independent colors or reuse that layer's remembered colors.
- Support `Active visual style` through the remembered family strategy.
- Set their style's loop (Pulse, Streak, and Flow loop; the others hold)
  unless the layer's loop lock preserves the value.
- Record the style, variant, and edge they rolled (session only); the Visual
  customization and Randomizer screens name it under the layer's style
  selector while the layer still has the gradient that roll produced.

Age and Trails share one style list, each layer with its own selection and
weights. A style says what a cell's color does as its phase advances (its age
for Age, the time since death for Trails):

| Style | Over the phase | Loops | Variants |
| --- | --- | --- | --- |
| Rise | background → color, then holds | no | Early / Late |
| Fade | color → background | no | Flash / Linger |
| Ring | background → color → background, once | no | Near / Far |
| Shift | one color → another, never the background | no | Two-tone / Path |
| Pulse | wide windows of color over the background | yes | Sweep / Bands |
| Streak | narrow windows, then a long rest at the background | yes | Single / Train |
| Flow | colors around a closed loop | yes | Close / Wide |

Every style also rolls an edge: soft, or crisp in about one roll in four, where
each color holds and switches at once (two stops at one position, which the
shader draws as a step). Crisp edges need two stops per color run, so layouts
use fewer colors when crisp. Rise and Fade are the halves of a Ring; Pulse and
Streak are Rings that loop, and Flow is a Shift that loops. Pulse and Streak
share one window layout and differ in width: Pulse fills the board with rings,
while a Streak travels through a grown pattern in birth order and leaves it
dark until it returns. A Streak's windows sit at the start of the phase, where
newborn cells enter, so a comet single streak's sharp, bright edge leads.
Identical repeated windows would only equal a shorter length, so a Train
gives each window its own color. Colors are fresh or the layer's remembered
colors (the link toggle); Trails Fade keeps its own color characters (ember,
ash, ghost, electric, burnout) until palettes are chosen separately. Visual
style recipes hand each layer style their own ordered colors and settings.

Refractory keeps its own styles, named for the path between the end of Age and
the start of Trails: Dip (close to the background), Settle (rests in a
residue), and Detour (through another hue).
[visualLayerRandomizerContract.ts](visualLayerRandomizerContract.ts) defines
style selections. The 2D indexed-lineage tonal generator intentionally overrides
ordinary family generation; Volume has no tonal override.

Composition lock preserves all flags and onset; Onset lock can preserve onset
while flags change. Background, Age/Trails timing, and whole-Visual locks keep
their own boundaries. Exact per-layer appearance locks are not implemented.

## Integration

[state/randomizer](../state/randomizer/README.md) and
[state/volumeRandomizer](../state/volumeRandomizer/) own state patches and lock
orchestration. Named weights/chances live in
[randomizerConfig.ts](../constants/randomizerConfig.ts), independently per
instrument. Keep local color math/topology beside its generator.

Applying a [snapshot](../state/snapshots/README.md) preserves the target
instrument's remembered strategy and rebases its layer colors from restored
gradients/Background. The other instrument's context is untouched.
[applyVisualPreset.ts](../state/applyVisualPreset.ts) and
[applyVolumeVisualPreset.ts](../state/applyVolumeVisualPreset.ts) are preset
application boundaries. Reuse these paths when adding appearances.
