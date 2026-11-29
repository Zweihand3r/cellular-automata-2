import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  findSeedWarpControls,
  isSeedWarped,
} from '../../simulation/seeding/patterns/seedWarp';
import { getSeedPattern } from '../../simulation/seeding/seedPatterns';
import { createSeedRegionGridMetrics } from '../../simulation/seeding/seedRegion';
import type {
  SeedParameterValues,
  SeedPatternId,
  SeedRegion,
} from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { SeedWarpControls } from '../components/domain/seeding/SeedWarpControls';

// The Warp group for patterns that can warp (Shape, Spokes). Live controls
// apply each change, as the Seed section's other controls do; the Designer
// previews until Apply. A new warp turns Warp on.
export function InstrumentSeedWarpControls({
  gridMetrics,
  liveApply = true,
  parameters,
  patternId,
  region,
  variant = 'full',
}: {
  gridMetrics: GridMetrics;
  liveApply?: boolean;
  parameters: SeedParameterValues;
  patternId: SeedPatternId;
  region: SeedRegion;
  variant?: 'compact' | 'full';
}) {
  const seedValue = useInstrumentStore((state) => state.seedValue);
  const setSeedParameter = useInstrumentStore((state) => state.setSeedParameter);
  const setSeedParameterPreview = useInstrumentStore(
    (state) => state.setSeedParameterPreview,
  );
  const beginSeedParameterPreview = useInstrumentStore(
    (state) => state.beginSeedParameterPreview,
  );
  const endSeedParameterPreview = useInstrumentStore(
    (state) => state.endSeedParameterPreview,
  );
  const rerollSeed = useInstrumentStore((state) => state.rerollSeed);
  const randomizeSeedValue = useInstrumentStore((state) => state.randomizeSeedValue);
  const setSeedValue = useInstrumentStore((state) => state.setSeedValue);
  const controls = findSeedWarpControls(
    getSeedPattern(patternId).getParameters(
      createSeedRegionGridMetrics(region, gridMetrics),
    ),
  );

  if (!controls) {
    return null;
  }

  const enabled = isSeedWarped(parameters);
  const updateParameter = liveApply ? setSeedParameter : setSeedParameterPreview;

  return (
    <SeedWarpControls
      controls={controls}
      enabled={enabled}
      parameters={parameters}
      seedValue={seedValue}
      variant={variant}
      onEnabledChange={(nextEnabled) => (
        updateParameter('warp', nextEnabled ? 'on' : 'off')
      )}
      onNumberInteractionEnd={liveApply ? endSeedParameterPreview : undefined}
      onNumberInteractionStart={liveApply ? beginSeedParameterPreview : undefined}
      onParameterChange={updateParameter}
      onReroll={() => {
        if (!enabled) {
          updateParameter('warp', 'on');
        }

        if (liveApply) {
          rerollSeed();
        } else {
          randomizeSeedValue();
        }
      }}
      onSeedValueChange={setSeedValue}
    />
  );
}
