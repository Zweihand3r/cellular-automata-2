import { Orbit, Repeat2, RotateCcw } from 'lucide-react';
import {
  MAX_VOLUME_RESOLUTION,
  MAX_VOLUME_VOXEL_FILL,
  MIN_VOLUME_RESOLUTION,
  MIN_VOLUME_VOXEL_FILL,
  VOLUME_VOXEL_AGE_SIZING_OPTIONS,
  VOLUME_WORLD_SHAPE_OPTIONS,
} from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import type {
  VolumeVoxelAgeSizingMode,
  VolumeWorldShape,
} from '../../state/volume/volumeTypes';
import { Button } from '../components/ui/Button';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { Select } from '../components/ui/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import { Toggle } from '../components/ui/Toggle';

export function VolumeGridSection() {
  const autoRotate = useVolumeInstrumentStore((state) => state.autoRotate);
  const boundsVisible = useVolumeInstrumentStore(
    (state) => state.boundsVisible,
  );
  const gridDimensions = useVolumeInstrumentStore(
    (state) => state.gridDimensions,
  );
  const voxelAgeSizingMode = useVolumeInstrumentStore(
    (state) => state.voxelAgeSizingMode,
  );
  const voxelFill = useVolumeInstrumentStore((state) => state.voxelFill);
  const voxelMinFill = useVolumeInstrumentStore(
    (state) => state.voxelMinFill,
  );
  const worldShape = useVolumeInstrumentStore((state) => state.worldShape);
  const wrapVolume = useVolumeInstrumentStore((state) => state.wrapVolume);
  const resetCamera = useVolumeInstrumentStore((state) => state.resetCamera);
  const setAutoRotate = useVolumeInstrumentStore(
    (state) => state.setAutoRotate,
  );
  const setBoundsVisible = useVolumeInstrumentStore(
    (state) => state.setBoundsVisible,
  );
  const setCubicResolution = useVolumeInstrumentStore(
    (state) => state.setCubicResolution,
  );
  const setVoxelAgeSizingMode = useVolumeInstrumentStore(
    (state) => state.setVoxelAgeSizingMode,
  );
  const setWrapVolume = useVolumeInstrumentStore(
    (state) => state.setWrapVolume,
  );
  const setVoxelFill = useVolumeInstrumentStore(
    (state) => state.setVoxelFill,
  );
  const setVoxelMinFill = useVolumeInstrumentStore(
    (state) => state.setVoxelMinFill,
  );
  const setWorldShape = useVolumeInstrumentStore(
    (state) => state.setWorldShape,
  );
  const resolution = gridDimensions.width;

  return (
    <CollapsibleSection
      buttons={[
        {
          disabled: worldShape === 'sphere',
          icon: Repeat2,
          label: 'Enable wrap world',
          pressed: wrapVolume,
          pressedLabel: 'Disable wrap world',
          onToggle: () => setWrapVolume(!wrapVolume),
        },
      ]}
      sectionId="volume-grid"
      title="Grid"
    >
      <ControlFieldRow label="World shape">
        <Select
          ariaLabel="Volume world shape"
          options={VOLUME_WORLD_SHAPE_OPTIONS}
          value={worldShape}
          onChange={(value) =>
            setWorldShape(value as VolumeWorldShape)}
        />
      </ControlFieldRow>

      <ControlRow>
        <span>Resolution</span>
        <Slider
          aria-label="Volume resolution"
          max={MAX_VOLUME_RESOLUTION}
          min={MIN_VOLUME_RESOLUTION}
          step={1}
          value={resolution}
          valueInput={{
            ariaLabel: 'Volume resolution value',
            onChange: setCubicResolution,
            suffix: '³',
          }}
        />
      </ControlRow>

      <ControlFieldRow label="Size by age">
        <Select
          ariaLabel="Voxel age sizing"
          options={VOLUME_VOXEL_AGE_SIZING_OPTIONS}
          value={voxelAgeSizingMode}
          onChange={(value) =>
            setVoxelAgeSizingMode(
              value as VolumeVoxelAgeSizingMode,
            )}
        />
      </ControlFieldRow>

      {voxelAgeSizingMode !== 'constant' && (
        <ControlRow>
          <span>Minimum fill</span>
          <Slider
            aria-label="Minimum voxel fill"
            max={voxelFill * 100}
            min={MIN_VOLUME_VOXEL_FILL * 100}
            step={1}
            value={Math.round(voxelMinFill * 100)}
            valueInput={{
              ariaLabel: 'Minimum voxel fill value',
              onChange: (value) => setVoxelMinFill(value / 100),
              suffix: '%',
            }}
          />
        </ControlRow>
      )}

      <ControlRow>
        <span>
          {voxelAgeSizingMode === 'constant'
            ? 'Voxel fill'
            : 'Maximum fill'}
        </span>
        <Slider
          aria-label={voxelAgeSizingMode === 'constant'
            ? 'Voxel fill'
            : 'Maximum voxel fill'}
          max={MAX_VOLUME_VOXEL_FILL * 100}
          min={MIN_VOLUME_VOXEL_FILL * 100}
          step={1}
          value={Math.round(voxelFill * 100)}
          valueInput={{
            ariaLabel: voxelAgeSizingMode === 'constant'
              ? 'Voxel fill value'
              : 'Maximum voxel fill value',
            onChange: (value) => setVoxelFill(value / 100),
            suffix: '%',
          }}
        />
      </ControlRow>

      <Switch
        checked={wrapVolume}
        disabled={worldShape === 'sphere'}
        label="Wrap world"
        onChange={setWrapVolume}
      />
      <Switch
        checked={boundsVisible}
        label="Show bounds"
        onChange={setBoundsVisible}
      />

      <div className="volume-action-row is-two-column">
        <Toggle
          icon={<Orbit size={15} strokeWidth={2.25} />}
          onToggle={() => setAutoRotate(!autoRotate)}
          pressed={autoRotate}
        >
          Auto rotate
        </Toggle>
        <Button
          icon={<RotateCcw size={15} strokeWidth={2.25} />}
          onClick={resetCamera}
        >
          Reset view
        </Button>
      </div>
    </CollapsibleSection>
  );
}
