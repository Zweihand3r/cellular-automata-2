import { RefreshCw, Sprout } from 'lucide-react';
import {
  getVolumeSeedPattern,
  VOLUME_SEED_PATTERN_OPTIONS,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import type { VolumeSeedPatternId } from '../../simulation/volume/seeding/volumeSeedTypes';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ControlFieldRow } from '../components/ControlFieldRow';
import { SeedParameterControls } from '../components/SeedParameterControls';
import { Select } from '../components/Select';

export function VolumeSeedSection() {
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const seedParameters = useVolumeInstrumentStore(
    (state) => state.seedParameters,
  );
  const seedPatternId = useVolumeInstrumentStore(
    (state) => state.seedPatternId,
  );
  const seedValue = useVolumeInstrumentStore((state) => state.seedValue);
  const applySeed = useVolumeInstrumentStore((state) => state.applySeed);
  const reseedVolume = useVolumeInstrumentStore(
    (state) => state.reseedVolume,
  );
  const selectSeedPattern = useVolumeInstrumentStore(
    (state) => state.selectSeedPattern,
  );
  const setSeedParameter = useVolumeInstrumentStore(
    (state) => state.setSeedParameter,
  );
  const seedPattern = getVolumeSeedPattern(seedPatternId);
  const isStochastic = seedPattern.stochastic;
  const handleSprout = isStochastic ? reseedVolume : applySeed;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Sprout,
          label: isStochastic ? 'Reroll and apply volume seed' : 'Apply volume seed',
          onClick: handleSprout,
        },
      ]}
      sectionId="volume-seed"
      title="Seed"
    >
      <ControlFieldRow label="Mode">
        <Select
          ariaLabel="Volume seed mode"
          options={VOLUME_SEED_PATTERN_OPTIONS}
          value={seedPatternId}
          onChange={(value) => (
            selectSeedPattern(value as VolumeSeedPatternId)
          )}
        />
      </ControlFieldRow>

      {isStochastic && (
        <ControlFieldRow label="Seed">
          <span className="volume-seed-value" title={seedValue}>
            {seedValue}
          </span>
        </ControlFieldRow>
      )}

      <SeedParameterControls
        controls={seedPattern.getParameters(gridDimensions)}
        parameters={seedParameters}
        onParameterChange={setSeedParameter}
      />

      <div className="volume-action-row is-two-column">
        <Button
          icon={<Sprout size={15} strokeWidth={2.25} />}
          variant="primary"
          onClick={applySeed}
        >
          Apply
        </Button>
        <Button
          icon={<RefreshCw size={15} strokeWidth={2.25} />}
          onClick={handleSprout}
        >
          {isStochastic ? 'Reseed' : 'Reapply'}
        </Button>
      </div>
    </CollapsibleSection>
  );
}
