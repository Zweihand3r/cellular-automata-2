import { RefreshCw, RotateCcw } from 'lucide-react';
import { VOLUME_RESOLUTION_OPTIONS } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { Button } from '../components/Button';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { ColorPicker } from '../components/ColorPicker';
import { ControlFieldRow } from '../components/ControlFieldRow';
import { ControlSummary } from '../components/ControlSummary';
import { Select } from '../components/Select';
import { Switch } from '../components/Switch';
import './VolumePrototypeSection.css';

export function VolumePrototypeSection() {
  const autoRotate = useVolumeInstrumentStore((state) => state.autoRotate);
  const backgroundColor = useVolumeInstrumentStore(
    (state) => state.backgroundColor,
  );
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const liveColor = useVolumeInstrumentStore((state) => state.liveColor);
  const seedValue = useVolumeInstrumentStore((state) => state.seedValue);
  const randomizeSeed = useVolumeInstrumentStore(
    (state) => state.randomizeSeed,
  );
  const resetCamera = useVolumeInstrumentStore((state) => state.resetCamera);
  const setAutoRotate = useVolumeInstrumentStore(
    (state) => state.setAutoRotate,
  );
  const setBackgroundColor = useVolumeInstrumentStore(
    (state) => state.setBackgroundColor,
  );
  const setCubicResolution = useVolumeInstrumentStore(
    (state) => state.setCubicResolution,
  );
  const setLiveColor = useVolumeInstrumentStore(
    (state) => state.setLiveColor,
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
          icon: RefreshCw,
          label: 'Regenerate static voxel state',
          onClick: randomizeSeed,
        },
        {
          icon: RotateCcw,
          label: 'Reset volume camera',
          onClick: resetCamera,
        },
      ]}
      className="volume-prototype-section"
      sectionId="volume"
      title="Volume Prototype"
    >
      <div className="volume-prototype-status">
        <span>Atlas-driven voxel presenter online</span>
        <small>
          Static RGBA8 state; ping-pong targets and the automata pass are
          intentionally not connected yet.
        </small>
      </div>

      <ControlSummary
        detail={`${voxelCount.toLocaleString()} addressable voxels`}
        title={`${gridDimensions.width} x ${gridDimensions.height} x ${gridDimensions.depth}`}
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

      <ControlFieldRow label="Seed">
        <span className="volume-seed-value" title={seedValue}>
          {seedValue}
        </span>
        <Button
          aria-label="Randomize static voxel seed"
          icon={<RefreshCw size={15} strokeWidth={2.25} />}
          onClick={randomizeSeed}
        />
      </ControlFieldRow>

      <Switch
        checked={autoRotate}
        label="Auto rotate"
        onChange={setAutoRotate}
      />

      <ControlFieldRow label="Background">
        <ColorPicker
          aria-label="Volume background color"
          value={backgroundColor}
          onChange={setBackgroundColor}
        />
      </ControlFieldRow>

      <ControlFieldRow label="Voxel color">
        <ColorPicker
          aria-label="Volume preview cell color"
          value={liveColor}
          onChange={setLiveColor}
        />
      </ControlFieldRow>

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
