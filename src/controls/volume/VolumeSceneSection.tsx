import { Box } from 'lucide-react';
import { SCENE_SHADOW_OPTIONS, type SceneShadowQuality } from '../../constants/scene';
import { MAX_VOLUME_GROUND_LIFT, MIN_VOLUME_GROUND_LIFT } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { SceneClayToolbarToggleView } from '../components/domain/scene/SceneClayToolbarToggle';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { ButtonGroup, ButtonGroupToggle } from '../components/ui/ButtonGroup';
import { Select } from '../components/ui/select/Select';
import { Slider } from '../components/ui/Slider';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { Switch } from '../components/ui/Switch';

// The collapsed header has no row labels, so its trigger names the setting.
const SHADOW_TRIGGER_LABELS: Record<SceneShadowQuality, string> = {
  off: 'Shadows off',
  low: 'Shadows low',
  medium: 'Shadows medium',
  high: 'Shadows high',
};

/**
 * How the volume is presented, mirroring the 2.5D Scene section. World shape stays in Grid
 * because it masks simulation cells and gates Wrap.
 */
export function VolumeSceneSection() {
  const shadowQuality = useVolumeInstrumentStore((state) => state.shadowQuality);
  const boundsVisible = useVolumeInstrumentStore((state) => state.boundsVisible);
  const groundEnabled = useVolumeInstrumentStore((state) => state.groundEnabled);
  const groundLift = useVolumeInstrumentStore((state) => state.groundLift);
  const clay = useVolumeInstrumentStore((state) => state.clayEnabled);
  const setClay = useVolumeInstrumentStore((state) => state.setClayEnabled);
  const setShadowQuality = useVolumeInstrumentStore((state) => state.setShadowQuality);
  const setGroundEnabled = useVolumeInstrumentStore((state) => state.setGroundEnabled);
  const setGroundLift = useVolumeInstrumentStore((state) => state.setGroundLift);
  const setBoundsVisible = useVolumeInstrumentStore((state) => state.setBoundsVisible);

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'volume-scene-shadows',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Shadows"
              maxWidth={112}
              options={SCENE_SHADOW_OPTIONS}
              triggerLabel={SHADOW_TRIGGER_LABELS[shadowQuality]}
              value={shadowQuality}
              onChange={setShadowQuality}
            />
          ),
        },
        {
          id: 'volume-scene-clay',
          visibility: 'collapsed',
          content: <SceneClayToolbarToggleView clay={clay} onToggle={() => setClay(!clay)} />,
        },
        {
          icon: Box,
          id: 'volume-scene-bounds',
          label: 'Show bounds',
          pressed: boundsVisible,
          pressedLabel: 'Hide bounds',
          visibility: 'collapsed',
          onToggle: () => setBoundsVisible(!boundsVisible),
        },
      ]}
      sectionId="volume-scene"
      title="Scene"
    >
      <ControlFieldRow label="Color">
        <ButtonGroup ariaLabel="Scene color" sizing="content">
          <ButtonGroupToggle pressed={!clay} onToggle={() => setClay(false)}>
            Palette
          </ButtonGroupToggle>
          <ButtonGroupToggle pressed={clay} onToggle={() => setClay(true)}>
            Clay
          </ButtonGroupToggle>
        </ButtonGroup>
      </ControlFieldRow>
      <Switch
        checked={groundEnabled}
        label="Ground"
        onChange={setGroundEnabled}
      />
      {groundEnabled && (
        <ControlRow as="label">
          <span title="Raises the volume above the ground, as a share of its height">Lift</span>
          <Slider
            min={MIN_VOLUME_GROUND_LIFT}
            max={MAX_VOLUME_GROUND_LIFT}
            step="0.01"
            value={groundLift}
            onChange={(event) => setGroundLift(Number(event.currentTarget.value))}
          />
          <output>{Math.round(groundLift * 100)}%</output>
        </ControlRow>
      )}
      <ControlFieldRow label="Shadows">
        <Select
          ariaLabel="Shadows"
          options={SCENE_SHADOW_OPTIONS}
          title="Cells shadow each other from the fixed light"
          value={shadowQuality}
          onChange={setShadowQuality}
        />
      </ControlFieldRow>
      <Switch
        checked={boundsVisible}
        label="Show bounds"
        onChange={setBoundsVisible}
      />
    </CollapsibleSection>
  );
}
