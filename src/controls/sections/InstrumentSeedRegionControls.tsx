import type { GridMetrics } from '../../simulation/engine/engineTypes';
import type { SeedRegion } from '../../simulation/seeding/seedTypes';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { SeedRegionControls } from '../components/domain/seeding/SeedRegionControls';

export function InstrumentSeedRegionControls({
  gridMetrics,
  liveApply = true,
  region,
  variant = 'full',
}: {
  gridMetrics: GridMetrics;
  liveApply?: boolean;
  region: SeedRegion;
  variant?: 'compact' | 'full';
}) {
  const setSeedRegion = useInstrumentStore(
    (state) => state.setSeedRegion,
  );
  const setSeedRegionPreview = useInstrumentStore(
    (state) => state.setSeedRegionPreview,
  );
  const beginPreview = useInstrumentStore(
    (state) => state.beginSeedParameterPreview,
  );
  const endPreview = useInstrumentStore(
    (state) => state.endSeedParameterPreview,
  );

  return (
    <SeedRegionControls
      dimensions={{
        height: gridMetrics.rows,
        width: gridMetrics.columns,
      }}
      label={<ControlLockLabel label="Area" target="seedRegion" />}
      region={region}
      variant={variant}
      onChange={(nextRegion) => (
        liveApply
          ? setSeedRegion(nextRegion as SeedRegion)
          : setSeedRegionPreview(nextRegion as SeedRegion)
      )}
      onInteractionEnd={liveApply ? endPreview : undefined}
      onInteractionStart={liveApply ? beginPreview : undefined}
    />
  );
}
