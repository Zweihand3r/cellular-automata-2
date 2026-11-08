import {
  MIN_SURFACE_SMOOTHNESS,
  MAX_SURFACE_SMOOTHNESS,
  SURFACE_COLOR_OPTIONS,
  SURFACE_SMOOTHNESS_STEP,
} from '../../../constants/surface';
import {
  SCENE_FORM_OPTIONS,
  SCENE_GROUND_OPTIONS,
  SCENE_SHADOW_OPTIONS,
  SCENE_PLATFORM_STEP,
  MIN_SCENE_PLATFORM_THICKNESS,
  MAX_SCENE_PLATFORM_THICKNESS,
  MIN_SCENE_PLATFORM_PADDING,
  MAX_SCENE_PLATFORM_PADDING,
  MIN_SCENE_NIGHT_AMOUNT,
  MAX_SCENE_NIGHT_AMOUNT,
} from '../../../constants/scene';
import { selectScenePlain, useInstrumentStore } from '../../../state/useInstrumentStore';
import { SurfaceControl } from '../../components/domain/scene/SurfaceControl';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';
import { ControlRow } from '../../components/layout/ControlRow';
import { ButtonGroup, ButtonGroupToggle } from '../../components/ui/ButtonGroup';
import { Select } from '../../components/ui/select/Select';
import { Slider } from '../../components/ui/Slider';
import { Switch } from '../../components/ui/Switch';
import { Toggle } from '../../components/ui/Toggle';
import { PlanetControls } from './PlanetControls';
import './SceneControls.css';

/** Every Scene control in its full form, as used by the Scene editor. */
export function SceneControls() {
  const form = useInstrumentStore((state) => state.sceneForm);
  const plain = useInstrumentStore(selectScenePlain);

  return (
    <>
      <SceneFormControl />
      <SceneSurfaceControl />
      {!plain && (
        <>
          <SceneSmoothnessControl />
          <SceneColorControl />
          <SceneBlendControl />
        </>
      )}
      <SceneGroundControl />
      <ScenePlatformControls />
      {form === 'planet' && <PlanetControls />}
      {!plain && (
        <>
          <SceneShadowsControl />
          <SceneNightControl />
        </>
      )}
      <SceneBackgroundControl />
    </>
  );
}

export function SceneFormControl() {
  const form = useInstrumentStore((state) => state.sceneForm);
  const setForm = useInstrumentStore((state) => state.setSceneForm);

  return (
    <ControlFieldRow label="Form">
      <Select ariaLabel="Scene form" options={SCENE_FORM_OPTIONS} value={form} onChange={setForm} />
    </ControlFieldRow>
  );
}

export function SceneSurfaceControl() {
  return (
    <ControlFieldRow label="Surface">
      <SurfaceControl />
    </ControlFieldRow>
  );
}

/** Landscape height smoothing. */
export function SceneSmoothnessControl() {
  const smoothSurface = useInstrumentStore((state) => state.surfaceType === 'smooth');
  const smoothness = useInstrumentStore((state) => state.surfaceSmoothness);
  const setSmoothness = useInstrumentStore((state) => state.setSurfaceSmoothness);

  if (!smoothSurface) return null;

  return (
    <ControlRow>
      <span title="Height smoothing">Smoothness</span>
      <Slider
        aria-label="Surface height smoothing"
        min={MIN_SURFACE_SMOOTHNESS}
        max={MAX_SURFACE_SMOOTHNESS}
        step={SURFACE_SMOOTHNESS_STEP}
        value={smoothness}
        valueInput={{ ariaLabel: 'Surface height smoothing value', suffix: ' cells', onChange: setSmoothness }}
      />
    </ControlRow>
  );
}

/**
 * Palette colors or Clay. Landscape's palette side is its blend select, which
 * stays usable while Clay is on: picking a blend returns to palette colors.
 */
export function SceneColorControl() {
  const smoothSurface = useInstrumentStore((state) => state.surfaceType === 'smooth');
  const clay = useInstrumentStore((state) => state.sceneClayEnabled);
  const colorMode = useInstrumentStore((state) => state.surfaceColorMode);
  const setColorMode = useInstrumentStore((state) => state.setSceneColorMode);
  const setClay = useInstrumentStore((state) => state.setSceneClayEnabled);

  if (!smoothSurface) {
    return (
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
    );
  }

  return (
    <ControlFieldRow label="Color">
      <span aria-label="Scene color" className="scene-color-split" role="group">
        <Select
          ariaLabel={clay ? 'Palette blend (Clay is on)' : 'Palette blend'}
          className={clay ? 'is-muted' : undefined}
          title={clay
            ? 'Clay is on. Choose a blend to use palette colors'
            : colorMode === 'auto-blend' ? 'Uses the height smoothing amount' : undefined}
          options={SURFACE_COLOR_OPTIONS}
          value={colorMode}
          onChange={setColorMode}
        />
        <Toggle
          className="scene-color-clay-toggle"
          pressed={clay}
          title={clay ? 'Use palette colors' : 'Use clay'}
          onToggle={() => setClay(!clay)}
        >
          Clay
        </Toggle>
      </span>
    </ControlFieldRow>
  );
}

/** Landscape color smoothing, shown only for Custom blend. */
export function SceneBlendControl() {
  const visible = useInstrumentStore((state) => (
    state.surfaceType === 'smooth'
    && !state.sceneClayEnabled
    && state.surfaceColorMode === 'blended'
  ));
  const colorSmoothness = useInstrumentStore((state) => state.surfaceColorSmoothness);
  const setColorSmoothness = useInstrumentStore((state) => state.setSurfaceColorSmoothness);

  if (!visible) return null;

  return (
    <ControlRow>
      <span title="Color smoothing">Blend</span>
      <Slider
        aria-label="Surface color smoothing"
        min={MIN_SURFACE_SMOOTHNESS}
        max={MAX_SURFACE_SMOOTHNESS}
        step={SURFACE_SMOOTHNESS_STEP}
        value={colorSmoothness}
        valueInput={{ ariaLabel: 'Surface color smoothing value', suffix: ' cells', onChange: setColorSmoothness }}
      />
    </ControlRow>
  );
}

/** Ground under a plane. Planets have no ground. */
export function SceneGroundControl() {
  const plane = useInstrumentStore((state) => state.sceneForm === 'plane');
  const groundMode = useInstrumentStore((state) => state.sceneGroundMode);
  const setGroundMode = useInstrumentStore((state) => state.setSceneGroundMode);

  if (!plane) return null;

  return (
    <ControlFieldRow label="Ground">
      <Select
        ariaLabel="Ground"
        options={SCENE_GROUND_OPTIONS}
        value={groundMode}
        onChange={setGroundMode}
      />
    </ControlFieldRow>
  );
}

function ScenePlatformControls() {
  const visible = useInstrumentStore((state) => (
    state.sceneForm === 'plane' && state.sceneGroundMode === 'platform'
  ));
  const thickness = useInstrumentStore((state) => state.scenePlatformThickness);
  const padding = useInstrumentStore((state) => state.scenePlatformPadding);
  const setThickness = useInstrumentStore((state) => state.setScenePlatformThickness);
  const setPadding = useInstrumentStore((state) => state.setScenePlatformPadding);

  if (!visible) return null;

  return (
    <>
      <ControlRow>
        <span>Thickness</span>
        <Slider
          aria-label="Platform thickness"
          min={MIN_SCENE_PLATFORM_THICKNESS}
          max={MAX_SCENE_PLATFORM_THICKNESS}
          step={SCENE_PLATFORM_STEP}
          value={thickness}
          valueInput={{ ariaLabel: 'Platform thickness value', suffix: ' cells', onChange: setThickness }}
        />
      </ControlRow>
      <ControlRow>
        <span>Padding</span>
        <Slider
          aria-label="Platform padding"
          min={MIN_SCENE_PLATFORM_PADDING}
          max={MAX_SCENE_PLATFORM_PADDING}
          step={SCENE_PLATFORM_STEP}
          value={padding}
          valueInput={{ ariaLabel: 'Platform padding value', suffix: ' cells', onChange: setPadding }}
        />
      </ControlRow>
    </>
  );
}

function SceneShadowsControl() {
  const shadowQuality = useInstrumentStore((state) => state.sceneShadowQuality);
  const setShadowQuality = useInstrumentStore((state) => state.setSceneShadowQuality);

  return (
    <ControlFieldRow label="Shadows">
      <Select
        ariaLabel="Shadows"
        options={SCENE_SHADOW_OPTIONS}
        value={shadowQuality}
        onChange={setShadowQuality}
      />
    </ControlFieldRow>
  );
}

/** Darkens, greys and cools the night side of raised surfaces. */
function SceneNightControl() {
  const nightAmount = useInstrumentStore((state) => state.sceneNightAmount);
  const setNightAmount = useInstrumentStore((state) => state.setSceneNightAmount);
  const nightLabel = nightAmount === 0 ? 'Off' : `${Math.round(nightAmount * 100)}%`;

  return (
    <ControlRow as="label">
      <span title="Darkens, greys and cools the side turned away from the sun">Night</span>
      <Slider
        min={MIN_SCENE_NIGHT_AMOUNT}
        max={MAX_SCENE_NIGHT_AMOUNT}
        step="0.01"
        value={nightAmount}
        onChange={(event) => setNightAmount(Number(event.currentTarget.value))}
      />
      <output>{nightLabel}</output>
    </ControlRow>
  );
}

function SceneBackgroundControl() {
  const blackBackground = useInstrumentStore((state) => state.sceneBlackBackground);
  const setBlackBackground = useInstrumentStore((state) => state.setSceneBlackBackground);

  return (
    <Switch
      label="Black background"
      checked={blackBackground}
      onChange={setBlackBackground}
    />
  );
}
