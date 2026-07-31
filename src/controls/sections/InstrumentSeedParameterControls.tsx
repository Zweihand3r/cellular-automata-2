import type { GridMetrics } from '../../simulation/engine/engineTypes';
import {
  getSeedPattern,
  getVisibleSeedParameters,
} from '../../simulation/seeding/seedPatterns';
import type {
  SeedParameterValues,
  SeedPatternId,
  SeedRegion,
} from '../../simulation/seeding/seedTypes';
import { createSeedRegionGridMetrics } from '../../simulation/seeding/seedRegion';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { ControlLockLabel } from '../components/domain/randomizer/ControlLockLabel';
import { SeedParameterControls } from '../components/domain/seeding/SeedParameterControls';

export type InstrumentSeedParameterControlsProps = {
  gridMetrics: GridMetrics;
  parameters: SeedParameterValues;
  patternId: SeedPatternId;
  region: SeedRegion;
  variant?: 'compact' | 'full';
  liveApply?: boolean;
};

export function InstrumentSeedParameterControls({
  gridMetrics,
  liveApply = true,
  parameters,
  patternId,
  region,
  variant = 'full',
}: InstrumentSeedParameterControlsProps) {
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
  const pattern = getSeedPattern(patternId);
  const controls = getVisibleSeedParameters(
    patternId,
    parameters,
    pattern.getParameters(
      createSeedRegionGridMetrics(region, gridMetrics),
    ),
  );
  const updateSeedParameter = liveApply
    ? setSeedParameter
    : setSeedParameterPreview;

  return (
    <SeedParameterControls
      controls={controls}
      getLabel={(control) => (
        control.id === pattern.variantParameterId
          ? (
            <ControlLockLabel
              label={control.label}
              target="seedVariant"
            />
          )
          : control.label
      )}
      parameters={parameters}
      variant={variant}
      onNumberInteractionEnd={liveApply
        ? endSeedParameterPreview
        : undefined}
      onNumberInteractionStart={liveApply
        ? beginSeedParameterPreview
        : undefined}
      onParameterChange={updateSeedParameter}
    />
  );
}
