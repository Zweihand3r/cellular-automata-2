import { RotateCcw } from 'lucide-react';
import { VOLUME_RESOLUTION_OPTIONS } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { Button } from '../components/ui/Button';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Select } from '../components/ui/Select';
import { Switch } from '../components/ui/Switch';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';
import { VolumeLockToggle } from './VolumeLockToggle';

export function VolumeGridSection() {
  const autoRotate = useVolumeInstrumentStore((state) => state.autoRotate);
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const wrapVolume = useVolumeInstrumentStore((state) => state.wrapVolume);
  const resetCamera = useVolumeInstrumentStore((state) => state.resetCamera);
  const setAutoRotate = useVolumeInstrumentStore(
    (state) => state.setAutoRotate,
  );
  const setCubicResolution = useVolumeInstrumentStore(
    (state) => state.setCubicResolution,
  );
  const setWrapVolume = useVolumeInstrumentStore(
    (state) => state.setWrapVolume,
  );
  const isRandomizerLocked = useVolumeRandomizerStore(
    (state) => state.locks.volume,
  );
  const randomizeVolumeSection = useVolumeRandomizerStore(
    (state) => state.randomizeVolumeSection,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );
  const resolution = gridDimensions.width;
  const voxelCount =
    gridDimensions.width *
    gridDimensions.height *
    gridDimensions.depth;

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: RotateCcw,
          label: 'Reset volume camera',
          onClick: resetCamera,
        },
      ]}
      lock={{
        isLocked: isRandomizerLocked,
        label: 'volume settings randomizer',
        onToggle: () => toggleRandomizerLock('volume'),
      }}
      randomize={{
        label: 'Randomize volume settings',
        onClick: randomizeVolumeSection,
      }}
      sectionId="volume-grid"
      title="Volume"
    >
      <ControlSummary
        detail={`${voxelCount.toLocaleString()} addressable voxels`}
        title={`${resolution} × ${resolution} × ${resolution}`}
      />

      <ControlFieldRow
        label={(
          <VolumeControlLockLabel
            label="Resolution"
            target="volumeResolution"
          />
        )}
      >
        <Select
          ariaLabel="Volume resolution"
          options={VOLUME_RESOLUTION_OPTIONS.map((option) => ({
            label: `${option} cubed`,
            value: option,
          }))}
          value={resolution}
          onChange={setCubicResolution}
        />
      </ControlFieldRow>

      <Switch
        checked={wrapVolume}
        label="Wrap world"
        lockControl={<VolumeLockToggle target="worldWrap" />}
        onChange={setWrapVolume}
      />
      <Switch
        checked={autoRotate}
        label="Auto rotate"
        onChange={setAutoRotate}
      />

      <Button
        fullWidth
        icon={<RotateCcw size={15} strokeWidth={2.25} />}
        onClick={resetCamera}
      >
        Reset view
      </Button>
    </CollapsibleSection>
  );
}
