# Visual generation

This directory generates colors, gradients, and coherent visual families for
2D and Volume. Stores orchestrate application and locks; engines render the
results. See [shared lifecycle/composition](../simulation/README.md) and
[2D presentation](../simulation/engine/README.md) for their contracts.

## Entry points

| Module | Responsibility |
| --- | --- |
| [visualFamilyRandomizer.ts](visualFamilyRandomizer.ts) | Complete Background/Alive/Age/Refractory/Trails appearance |
| [visualRecipes.ts](visualRecipes.ts), [visualRecipeGenerator.ts](visualRecipeGenerator.ts) | Recipes, run for full rolls and Active recipe layer rerolls |
| [visualRecipePalette.ts](visualRecipePalette.ts), [visualFamilyColorGenerator.ts](visualFamilyColorGenerator.ts) | Per-layer palettes: swatch rules and roles, rerolls, kept palettes, spares, rebuilding from gradients; role colors |
| [paletteRecolor.ts](paletteRecolor.ts) | Palette swatch edits: recoloring gradients in place, edit sessions |
| [visualFamilyRefractoryGenerator.ts](visualFamilyRefractoryGenerator.ts), [refractoryGradientCore.ts](refractoryGradientCore.ts) | Refractory colors consistent with family, state count, and Trails onset |
| [layerGradientRandomizer.ts](layerGradientRandomizer.ts), [layerGradientShapes.ts](layerGradientShapes.ts), [refractoryLayerRandomizer.ts](refractoryLayerRandomizer.ts) | Dedicated layer styles: shared Age/Trails styles and their layouts, and Refractory |
| [ageGradientRandomizer.ts](ageGradientRandomizer.ts), [trailGradientRandomizer.ts](trailGradientRandomizer.ts) | Stop-color shuffles on the current stops |
| [visualGenerationContext.ts](visualGenerationContext.ts), [gradientColorReuse.ts](gradientColorReuse.ts) | Remembered strategy and palettes, rebasing; color ordering for shuffles |
| [flowGradientGenerator.ts](flowGradientGenerator.ts) | Reusable color paths and topology |
| [tonalGradientGenerator.ts](tonalGradientGenerator.ts), [tonalRecipePalette.ts](tonalRecipePalette.ts) | 2D indexed-lineage tonal override: tonal recipes and Contrast |
| [phaseLengthScale.ts](phaseLengthScale.ts) | Grid-size scaling for rolled Age/Trails lengths ([rules](../state/randomizer/README.md#visuals-and-ownership)) |
| [livingCellColors.ts](livingCellColors.ts) | Shared living/any-color visibility predicates |

Use [colorUtils](../utilities/colorUtils.ts),
[gradientUtils](../utilities/gradientUtils.ts), and
[paletteUtils](../utilities/paletteUtils.ts) before adding local helper copies.
Configuration/types live in [visualPresets.ts](../constants/visualPresets.ts),
[visualFamilyTypes.ts](../constants/visualFamilyTypes.ts), and
[visualLayers.ts](../constants/visualLayers.ts).

## Profiles, presets, and composition

- [visualFamilyPresets.ts](../constants/visualFamilyPresets.ts) supplies
  user-facing complete presets in recipe order: recipe, Background/Alive, all
  three layers including disabled ones, composition, and onset. Each layer
  uses at most four main colors besides the background and colors just off it,
  so the palette rebuilt from a preset shows all of them. Applying one replaces
  that instrument's generation context, which remembers the preset so the
  Recipe summary can name it while its gradients show. Global and Visual
  section rolls also apply presets now and then
  ([randomizer](../state/randomizer/README.md#visuals-and-ownership)). Alive
  visibility and 2D effects remain independent.
- Preset lengths are written for the randomizer's reference grid; applying a
  preset in 2D multiplies them by the grid's full scale
  ([phaseLengthScale.ts](phaseLengthScale.ts),
  [rules](../state/randomizer/README.md#visuals-and-ownership)). Volume applies
  them as written.
- A preset with `variantOf` is a close variant of another (Tropical, Arid,
  and Arctic Coast of Coastal Map; Magma and Cooling Flow of Lava): it stays
  out of preset menus and lists (`LISTED_VISUAL_PRESETS`), and when a roll
  applies a preset it shares its parent's slot, so variants never thin out
  the recipe's other presets. A Specimens specimen may list its own presets,
  variants included, which its rolls pick evenly (Lava's; see the
  [randomizer](../state/randomizer/README.md#global-focus)); a preset marked
  `listedOnly` (Magma, Cooling Flow) rolls only where it is listed by id
  (the Lava specimen, Rivers' lava), never by recipe weight.
- Presets marked `startup` (black background, white Alive) are the session's
  possible opening looks. [startupVisualProfile.ts](startupVisualProfile.ts)
  picks one per application session and returns detached gradient data for
  both instruments; only the appearance applies, and instrument defaults own
  initial composition and Trails onset. The 2D grid is sized after launch, so
  the startup lengths scale once, when its first real size arrives, unless they
  no longer match the startup look. Thermal is also the default snapshot's
  look.
- [visualCompositions.ts](../constants/visualCompositions.ts) contains eight
  convenience recipes for three independent booleans. Applying a recipe copies
  flags and any recommended onset; direct toggles preserve onset. Retain
  gradients and timing when layers are disabled. With regions on, Region B
  can show its own layers over the shared gradients and timing
  ([regions](../simulation/rules/README.md#split-rules)).

## Generation and locks

Family generation produces a coherent appearance for every layer. The
family-only action preserves Background, composition, and onset while replacing
family appearance and unlocked timing. Global/Visual randomizers may also pick
composition/onset; C2 filtering removes recipes requiring Refractory.

Each recipe (internally a family strategy) is defined in
[visualRecipes.ts](visualRecipes.ts):

- How to draw each layer's four swatches (Age a1 to a4, Trails t1 to t4).
  A swatch has a role (bright, mid, subtle, deep, glow, neon, ash, and
  Divergence's shared color) that sets its saturation and lightness against
  the background, and a hue rule: offsets from another swatch (either
  layer's) or the background's palette hue, optionally turning one way for
  the whole layer so a chain walks around the wheel, or fixed windows
  (Heatmap only, by choice: every other recipe follows the palette's hues).
  A swatch can instead copy the other layer's (Rise/Fall, Wake, Terrace, and
  Ember start Trails from Age's peak; Divergence shares two) or step between
  two of its layer's swatches (Polarity's and Heatmap's ramps).
  Accents are vivid: bright swatches keep their lightness where hues still
  read (HSL washes out toward white) and lift or darken to a minimum contrast
  with the background, so blues on dark and yellows on light stay visible.
  Now and then (15%) a palette on a dark background takes a pastel mood
  instead: its bright, mid, glow, and neon swatches all lift into pastels
  together. A full roll picks one mood for the palette; a layer reroll and a
  layer style shuffle each pick their own (a shuffle's spares follow its
  mood), and a fire Trails fade stays vivid.
- Weighted forms, each giving Age and Trails a layer style (variant weights,
  crisp chance, length, loop chance) and a color path through the layer's own
  swatches, plus the background and colors just off it. Most paths use all
  four; Contour's two-color lines leave Age two spares.
  Forms can share one length (Polarity, Heatmap) or set Trails' length as a
  ratio of Age's (Tide).
- Optionally, the layer its look rests on (`lead`), which global rolls keep
  visible ([randomizer](../state/randomizer/README.md#visuals-and-ownership)).
- The Refractory bridge it uses: one of the nine refractory color paths in
  [visualFamilyRefractoryGenerator.ts](visualFamilyRefractoryGenerator.ts),
  named for the style each was made for.

A full roll draws fresh palettes (planned with the strategy, so the store
remembers them) and one form. An Active recipe reroll of one layer runs
the same recipe: it keeps the other layer's swatches, draws the layer's own
again away from their previous hues (copying back a swatch the other layer
copied, and placing a swatch back from the other layer's swatch drawn from
it, so links hold), and takes a fresh form for that layer. The nine original styles keep their ids, layer
roles, loops, lengths, and refractory paths in recipe form; they use soft edges.
Seven newer recipes build on the shared layer styles: Scan (a long single
Streak), Contour (a short crisp Streak drawing birth-time lines), Wake (an Age
Ring trailing the growth front), Afterimage (a far Trails Ring), Terrace (crisp
Rise and Shift), Tide (two Flows whose lengths drift apart), and Ember (a
burn-out in the palette's hue: glow to a deeper shade on Age, that shade to ash
on Trails; fire on warm hues). Their focus weights are in the
[randomizer](../state/randomizer/README.md#visuals-and-ownership).

Each instrument's session-only `VisualGenerationContext` holds its last family
strategy and Age's and Trails' palettes. Full
rolls, Active recipe rerolls, and layer shuffles set the palettes;
presets, startup looks, snapshots, and stop color shuffles rebuild a layer's
from its gradient. It is generation input, excluded from instrument snapshots
and persisted randomizer preferences.

### Palette

Age and Trails each have a palette of four swatches: the colors the layer's
gradient is built from. Every other color in it is the background, a color
just off it, or a step between two swatches (a soft flow's midpoints, which
never carry more chroma than their stronger neighbour), so the swatches are
the gradient's peaks and nothing in it is stronger. A style that uses fewer
than four leaves spares, drawn hollow (a ring of their color); shuffles from a
locked palette can use them. The Visual panel shows each layer's swatches as
a 2x2 grid beside its shuffle button, ringed while the layer's Palette lock is
on; both Visual editors give each layer a Palette row with its own Palette
lock, and the Randomizer screen shows each as a strip beside its lock.

- Editing a swatch recolors in place ([paletteRecolor.ts](paletteRecolor.ts)):
  its layer's gradient and Refractory's, which draws from both layers. Each
  stop belongs to the swatch it is nearest, and the edited swatch's stops move
  by the same hue, saturation, and lightness change; positions, timing, other
  stops, and stops nearer the background than to any swatch stay. Each step of
  a drag is measured from where the edit began, so dragging back restores the
  original exactly. The other layer keeps its colors, even where a roll
  started it from the edited swatch. Edits land in the gradients, so snapshots
  and presets need no palette field.
- A layer's Palette lock keeps its four colors exactly through full and
  section rolls, Recipe shuffles, and Active recipe rerolls (a
  style uses each swatch as it is, even where its role would have drawn
  another shade), and the layer's style shuffles draw from them. Styles,
  forms, layer styles, and timing still vary, and the other layer still rolls
  around it.
- Unlocked, rolls draw fresh swatches, and a style shuffle draws up to four
  colors for its style, which become the layer's swatches; so do a stop color
  shuffle's colors. Rebuilding from a gradient (presets, startup looks,
  snapshots, stop color shuffles) takes its strongest colors, farthest from
  grey and spread in hue, in gradient order, skipping colors just off the
  background, and fills spares. Editing stops by hand changes only the
  gradient; swatches it no longer uses show as spares.
- Refractory takes its colors from the swatches Age and Trails use: bridge
  accents and a Detour's middle are the swatches nearest the hues they ask
  for, made visible against the background if needed; Dip and Settle blend the
  path's ends with the background.

Lineage tonal looks use grey palettes instead
([tonalRecipePalette.ts](tonalRecipePalette.ts)): each swatch's role sets its
value between the background and black or white (glows near the foreground,
deep shades near the background), a layer's own swatches stay at least 0.1
apart, and copies and steps follow the recipe. A grey background keeps a grey
near-background.

Dedicated layer randomizers:

- Change only their target gradient and applicable unlocked timing, preserving
  Alive color and layer activation.
- Draw from the layer's palette when its Palette lock is on; otherwise draw up
  to four colors for the style (see [Palette](#palette)).
- Support `Active recipe` through the remembered family strategy.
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
gives each window its own color. Shuffles take up to four fresh colors, or the
locked palette's; fresh Trails Fades keep their own color characters (ember,
ash, ghost, electric, burnout), and soft flows add midpoints between colors far
apart in hue. Recipes hand each layer style their
own ordered colors and settings.

Refractory keeps its own styles, named for the path between the end of Age and
the start of Trails: Dip (close to the background), Settle (rests in a
residue), and Detour (through another hue).
[visualLayerRandomizerContract.ts](visualLayerRandomizerContract.ts) defines
style selections. The 2D indexed-lineage tonal generator intentionally overrides
ordinary family generation; Volume has no tonal override. Its looks are
tonal versions of the recipes whose look comes from their shape (the recipe's
layer styles, timing, lead layer, and Refractory bridge on its grey palette)
plus Contrast, a tonal-only look of solid Alive cells with fading Trails.
Recipes whose look is mostly hue collapse into another in grey, so they have
no tonal version: Heatmap and Divergence fold into Polarity, Ember into
Rise/Fall, and Tide and Plasma into Cycle. A tonal look is remembered like a
recipe, so Active recipe rerolls and layer style shuffles stay grey.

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
