# Visual generation

This directory generates colors, gradients, and coherent visual families for
2D and Volume. Stores orchestrate application and locks; engines render the
results. See [shared lifecycle/composition](../simulation/README.md) and
[2D presentation](../simulation/engine/README.md) for their contracts.

## Entry points

| Module | Responsibility |
| --- | --- |
| [visualFamilyRandomizer.ts](visualFamilyRandomizer.ts) | Complete Background/Alive/Age/Refractory/Trails appearance |
| [visualFamilyStrategyGenerator.ts](visualFamilyStrategyGenerator.ts) | Family strategy and coordinated Age/Trails generation |
| [visualFamilyLayerGenerator.ts](visualFamilyLayerGenerator.ts) | Targeted regeneration against a remembered family |
| [visualFamilyRefractoryGenerator.ts](visualFamilyRefractoryGenerator.ts), [refractoryGradientCore.ts](refractoryGradientCore.ts) | Refractory colors consistent with family, state count, and Trails onset |
| [ageGradientRandomizer.ts](ageGradientRandomizer.ts), [trailGradientRandomizer.ts](trailGradientRandomizer.ts), [refractoryLayerRandomizer.ts](refractoryLayerRandomizer.ts) | Dedicated layer styles |
| [visualGenerationContext.ts](visualGenerationContext.ts), [gradientColorReuse.ts](gradientColorReuse.ts) | Remembered strategy/colors, rebasing, color reuse |
| [flowGradientGenerator.ts](flowGradientGenerator.ts), [directionalGradientGenerator.ts](directionalGradientGenerator.ts), [pulsingGradientGenerator.ts](pulsingGradientGenerator.ts), [gradientDistributionGenerator.ts](gradientDistributionGenerator.ts) | Reusable color paths, topology, and stop distribution |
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

Each instrument's session-only `VisualGenerationContext` holds its last family
strategy and reusable colors per layer. It is generation input, excluded from
instrument snapshots and persisted randomizer preferences. Dedicated layer
randomizers:

- Change only their target gradient and applicable unlocked timing, preserving
  Alive color and layer activation.
- Generate independent colors or reuse that layer's remembered colors.
- Support `Active visual style` through the remembered family strategy.
- Generate Echo Trails as loops unless the Trails-loop lock preserves the value.

Refractory's standard styles are Flow, Fade, and Stain.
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
