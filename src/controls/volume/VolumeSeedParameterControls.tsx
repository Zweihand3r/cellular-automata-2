import type {
  SeedParameterValues,
  VolumeSeedRegion,
} from '../../simulation/seeding/seedTypes';
import {
  volumeSeedRegionDimensions,
} from '../../simulation/seeding/seedRegion';
import {
  getVisibleVolumeSeedParameters,
  getVolumeSeedPattern,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import type {
  VolumeSeedPatternId,
} from '../../simulation/volume/seeding/volumeSeedTypes';
import type {
  VolumeGridDimensions,
} from '../../state/volume/volumeTypes';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import {
  SeedParameterControls,
} from '../components/domain/seeding/SeedParameterControls';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';

export function VolumeSeedParameterControls({
  dimensions,
  liveApply = true,
  parameters,
  patternId,
  region,
  variant = 'full',
}: {
  dimensions: VolumeGridDimensions;
  liveApply?: boolean;
  parameters: SeedParameterValues;
  patternId: VolumeSeedPatternId;
  region: VolumeSeedRegion;
  variant?: 'compact' | 'full';
}) {
  const setSeedParameter = useVolumeInstrumentStore(
    (state) => state.setSeedParameter,
  );
  const setSeedParameterPreview = useVolumeInstrumentStore(
    (state) => state.setSeedParameterPreview,
  );
  const beginSeedParameterPreview = useVolumeInstrumentStore(
    (state) => state.beginSeedParameterPreview,
  );
  const endSeedParameterPreview = useVolumeInstrumentStore(
    (state) => state.endSeedParameterPreview,
  );
  const pattern = getVolumeSeedPattern(patternId);
  const controls = getVisibleVolumeSeedParameters(
    patternId,
    parameters,
    pattern.getParameters(
      volumeSeedRegionDimensions(region, dimensions),
    ),
  );

  return (
    <SeedParameterControls
      controls={controls}
      getLabel={(control) => (
        control.id === pattern.variantParameterId
          ? (
              <VolumeControlLockLabel
                label={control.label}
                target="seedVariant"
              />
            )
          : control.label
      )}
      parameters={parameters}
      variant={variant}
      onNumberInteractionEnd={
        liveApply ? endSeedParameterPreview : undefined
      }
      onNumberInteractionStart={
        liveApply ? beginSeedParameterPreview : undefined
      }
      onParameterChange={
        liveApply
          ? setSeedParameter
          : setSeedParameterPreview
      }
    />
  );
}
