import { useState } from 'react';
import { Boxes, Repeat2 } from 'lucide-react';
import {
  MAX_VOLUME_RESOLUTION,
  MAX_VOLUME_VOXEL_FILL,
  MIN_VOLUME_RESOLUTION,
  MIN_VOLUME_VOXEL_FILL,
  VOLUME_RESOLUTION_WARNING_THRESHOLD,
  VOLUME_VOXEL_AGE_SIZING_OPTIONS,
  VOLUME_WORLD_SHAPE_OPTIONS,
} from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import type {
  VolumeVoxelAgeSizingMode,
  VolumeWorldShape,
} from '../../state/volume/volumeTypes';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { Switch } from '../components/ui/Switch';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { ToolbarSliderPopover } from '../components/ui/ToolbarSliderPopover';
import './VolumeGridSection.css';

export function VolumeGridSection() {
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
  const [draftResolution, setDraftResolution] = useState<number | null>(null);
  const displayedResolution = draftResolution ?? resolution;

  const commitResolution = (nextResolution = displayedResolution) => {
    if (nextResolution !== resolution) {
      setCubicResolution(nextResolution);
    }

    setDraftResolution(null);
  };

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'volume-grid-world-shape',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Volume world shape"
              maxWidth={64}
              options={VOLUME_WORLD_SHAPE_OPTIONS}
              value={worldShape}
              onChange={(value) => setWorldShape(value as VolumeWorldShape)}
            />
          ),
        },
        {
          id: 'volume-grid-resolution',
          visibility: 'collapsed',
          content: (
            <ToolbarSliderPopover
              ariaValueText={`${displayedResolution} cubed`}
              icon={Boxes}
              label={`Adjust volume resolution, ${displayedResolution} cubed`}
              max={MAX_VOLUME_RESOLUTION}
              min={MIN_VOLUME_RESOLUTION}
              output={`${displayedResolution}³`}
              popoverLabel="Volume resolution"
              value={displayedResolution}
              onCancel={() => setDraftResolution(null)}
              onChange={setDraftResolution}
              onCommit={commitResolution}
            />
          ),
        },
        {
          disabled: worldShape === 'sphere',
          icon: Repeat2,
          label: 'Enable wrap world',
          pressed: wrapVolume,
          pressedLabel: 'Disable wrap world',
          visibility: 'collapsed',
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
          className={displayedResolution > VOLUME_RESOLUTION_WARNING_THRESHOLD
            ? 'volume-resolution-slider is-warning'
            : 'volume-resolution-slider'}
          max={MAX_VOLUME_RESOLUTION}
          min={MIN_VOLUME_RESOLUTION}
          step={1}
          value={displayedResolution}
          onBlur={() => commitResolution()}
          onKeyUp={(event) => {
            commitResolution(Number(event.currentTarget.value));
          }}
          onPointerCancel={() => {
            setDraftResolution(null);
          }}
          onPointerUp={(event) => {
            commitResolution(Number(event.currentTarget.value));
          }}
          valueInput={{
            ariaLabel: 'Volume resolution value',
            onBlur: commitResolution,
            onChange: setDraftResolution,
            onInteractionEnd: commitResolution,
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

    </CollapsibleSection>
  );
}
