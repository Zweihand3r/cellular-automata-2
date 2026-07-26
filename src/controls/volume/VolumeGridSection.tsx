import { RotateCcw } from 'lucide-react';
import { VOLUME_RESOLUTION_OPTIONS } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ControlFieldRow } from '../components/ControlFieldRow';
import { ControlSummary } from '../components/ControlSummary';
import { Select } from '../components/Select';
import { Switch } from '../components/Switch';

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
      sectionId="volume-grid"
      title="Volume"
    >
      <ControlSummary
        detail={`${voxelCount.toLocaleString()} addressable voxels`}
        title={`${resolution} × ${resolution} × ${resolution}`}
      />

      <ControlFieldRow label="Resolution">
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
