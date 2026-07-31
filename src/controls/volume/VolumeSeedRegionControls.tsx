import type {
  VolumeSeedRegion,
} from '../../simulation/seeding/seedTypes';
import type {
  VolumeGridDimensions,
} from '../../state/volume/volumeTypes';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import {
  SeedRegionControls,
} from '../components/domain/seeding/SeedRegionControls';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';

export function VolumeSeedRegionControls({
  dimensions,
  liveApply = true,
  region,
  variant = 'full',
}: {
  dimensions: VolumeGridDimensions;
  liveApply?: boolean;
  region: VolumeSeedRegion;
  variant?: 'compact' | 'full';
}) {
  const setSeedRegion = useVolumeInstrumentStore(
    (state) => state.setSeedRegion,
  );
  const setSeedRegionPreview = useVolumeInstrumentStore(
    (state) => state.setSeedRegionPreview,
  );
  const beginPreview = useVolumeInstrumentStore(
    (state) => state.beginSeedParameterPreview,
  );
  const endPreview = useVolumeInstrumentStore(
    (state) => state.endSeedParameterPreview,
  );

  return (
    <SeedRegionControls
      dimensions={dimensions}
      label={(
        <VolumeControlLockLabel label="Area" target="seedRegion" />
      )}
      region={region}
      variant={variant}
      onChange={(nextRegion) => (
        liveApply
          ? setSeedRegion(nextRegion as VolumeSeedRegion)
          : setSeedRegionPreview(nextRegion as VolumeSeedRegion)
      )}
      onInteractionEnd={liveApply ? endPreview : undefined}
      onInteractionStart={liveApply ? beginPreview : undefined}
    />
  );
}
