import { RefreshCw, Sprout } from 'lucide-react';
import {
  MAX_VOLUME_SEED_DENSITY,
  MAX_VOLUME_SEED_RADIUS,
  MIN_VOLUME_SEED_DENSITY,
  MIN_VOLUME_SEED_RADIUS,
  VOLUME_SEED_MODE_OPTIONS,
} from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import type { VolumeSeedMode } from '../../state/volume/volumeTypes';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ControlFieldRow } from '../components/ControlFieldRow';
import { ControlRow } from '../components/ControlRow';
import { Select } from '../components/Select';
import { Slider } from '../components/Slider';

export function VolumeSeedSection() {
  const seedDensity = useVolumeInstrumentStore((state) => state.seedDensity);
  const seedMode = useVolumeInstrumentStore((state) => state.seedMode);
  const seedRadius = useVolumeInstrumentStore((state) => state.seedRadius);
  const seedValue = useVolumeInstrumentStore((state) => state.seedValue);
  const applySeed = useVolumeInstrumentStore((state) => state.applySeed);
  const reseedVolume = useVolumeInstrumentStore(
    (state) => state.reseedVolume,
  );
  const setSeedDensity = useVolumeInstrumentStore(
    (state) => state.setSeedDensity,
  );
  const setSeedMode = useVolumeInstrumentStore((state) => state.setSeedMode);
  const setSeedRadius = useVolumeInstrumentStore(
    (state) => state.setSeedRadius,
  );
  const isStochastic = seedMode === 'noise';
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
          options={VOLUME_SEED_MODE_OPTIONS}
          value={seedMode}
          onChange={(value) => setSeedMode(value as VolumeSeedMode)}
        />
      </ControlFieldRow>

      {isStochastic && (
        <>
          <ControlFieldRow label="Seed">
            <span className="volume-seed-value" title={seedValue}>
              {seedValue}
            </span>
          </ControlFieldRow>
          <ControlRow as="label">
            <span>Density</span>
            <Slider
              min={MIN_VOLUME_SEED_DENSITY * 100}
              max={MAX_VOLUME_SEED_DENSITY * 100}
              step="1"
              value={Math.round(seedDensity * 100)}
              onChange={(event) => setSeedDensity(
                Number(event.currentTarget.value) / 100,
              )}
            />
            <output>{Math.round(seedDensity * 100)}%</output>
          </ControlRow>
        </>
      )}

      {!isStochastic && (
        <ControlRow as="label">
          <span>Radius</span>
          <Slider
            min={MIN_VOLUME_SEED_RADIUS * 100}
            max={MAX_VOLUME_SEED_RADIUS * 100}
            step="1"
            value={Math.round(seedRadius * 100)}
            onChange={(event) => setSeedRadius(
              Number(event.currentTarget.value) / 100,
            )}
          />
          <output>{Math.round(seedRadius * 100)}%</output>
        </ControlRow>
      )}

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
