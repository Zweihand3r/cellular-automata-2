import {
  LANDSCAPE_GROUND_OPTIONS,
  LANDSCAPE_SHADOW_OPTIONS,
  LANDSCAPE_PLATFORM_STEP,
  MIN_LANDSCAPE_PLATFORM_THICKNESS,
  MAX_LANDSCAPE_PLATFORM_THICKNESS,
  MIN_LANDSCAPE_PLATFORM_PADDING,
  MAX_LANDSCAPE_PLATFORM_PADDING,
} from '../../constants/landscape';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { Select } from '../components/ui/select/Select';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { Switch } from '../components/ui/Switch';
import { Slider } from '../components/ui/Slider';
import { LandscapeControls } from './LandscapeControls';

const SCENE_OPTIONS = [
  { value: 'landscape', label: 'Landscape' },
] as const;

export function SceneSection() {
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const setDisplayMode = useInstrumentStore((state) => state.setDisplayMode);
  const groundMode = useInstrumentStore((state) => state.landscapeGroundMode);
  const setGroundMode = useInstrumentStore((state) => state.setLandscapeGroundMode);
  const thickness = useInstrumentStore((state) => state.landscapePlatformThickness);
  const padding = useInstrumentStore((state) => state.landscapePlatformPadding);
  const setThickness = useInstrumentStore((state) => state.setLandscapePlatformThickness);
  const setPadding = useInstrumentStore((state) => state.setLandscapePlatformPadding);
  const shadowQuality = useInstrumentStore((state) => state.landscapeShadowQuality);
  const setShadowQuality = useInstrumentStore((state) => state.setLandscapeShadowQuality);
  const clayEnabled = useInstrumentStore((state) => state.landscapeClayEnabled);
  const setClayEnabled = useInstrumentStore((state) => state.setLandscapeClayEnabled);

  return (
    <CollapsibleSection
      sectionId="scene"
      title="Scene"
      controls={[
        {
          id: 'scene-type',
          visibility: 'collapsed',
          content: <ToolbarSelect ariaLabel="Scene type" options={SCENE_OPTIONS} value={displayMode} onChange={setDisplayMode} />,
        },
        {
          id: 'ground-mode',
          visibility: 'collapsed',
          hidden: displayMode !== 'landscape',
          content: (
            <ToolbarSelect
              ariaLabel="Ground"
              options={LANDSCAPE_GROUND_OPTIONS}
              value={groundMode}
              onChange={setGroundMode}
            />
          ),
        },
        {
          id: 'shadow-quality',
          visibility: 'collapsed',
          hidden: displayMode !== 'landscape',
          content: (
            <ToolbarSelect
              ariaLabel="Shadows"
              options={LANDSCAPE_SHADOW_OPTIONS}
              value={shadowQuality}
              onChange={setShadowQuality}
            />
          ),
        },
      ]}
    >
      <ControlFieldRow label="Type">
        <Select ariaLabel="Scene type" options={SCENE_OPTIONS} value={displayMode} onChange={setDisplayMode} />
      </ControlFieldRow>
      {displayMode === 'landscape' && (
        <>
          <ControlFieldRow label="Ground">
            <Select
              ariaLabel="Ground"
              options={LANDSCAPE_GROUND_OPTIONS}
              value={groundMode}
              onChange={setGroundMode}
            />
          </ControlFieldRow>
          {groundMode === 'platform' && (
            <>
              <ControlRow>
                <span>Thickness</span>
                <Slider
                  aria-label="Platform thickness"
                  min={MIN_LANDSCAPE_PLATFORM_THICKNESS}
                  max={MAX_LANDSCAPE_PLATFORM_THICKNESS}
                  step={LANDSCAPE_PLATFORM_STEP}
                  value={thickness}
                  valueInput={{ ariaLabel: 'Platform thickness value', suffix: ' cells', onChange: setThickness }}
                />
              </ControlRow>
              <ControlRow>
                <span>Padding</span>
                <Slider
                  aria-label="Platform padding"
                  min={MIN_LANDSCAPE_PLATFORM_PADDING}
                  max={MAX_LANDSCAPE_PLATFORM_PADDING}
                  step={LANDSCAPE_PLATFORM_STEP}
                  value={padding}
                  valueInput={{ ariaLabel: 'Platform padding value', suffix: ' cells', onChange: setPadding }}
                />
              </ControlRow>
            </>
          )}
          <ControlFieldRow label="Shadows">
            <Select
              ariaLabel="Shadows"
              options={LANDSCAPE_SHADOW_OPTIONS}
              value={shadowQuality}
              onChange={setShadowQuality}
            />
          </ControlFieldRow>
          <Switch label="Clay view" checked={clayEnabled} onChange={setClayEnabled} />
          <LandscapeControls />
        </>
      )}
    </CollapsibleSection>
  );
}
