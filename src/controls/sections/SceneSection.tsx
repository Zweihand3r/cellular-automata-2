import {
  SURFACE_OPTIONS,
  PLANET_SURFACE_OPTIONS,
  MIN_SURFACE_SMOOTHNESS,
  MAX_SURFACE_SMOOTHNESS,
  SURFACE_SMOOTHNESS_STEP,
} from '../../constants/surface';
import {
  SCENE_FORM_OPTIONS,
  SCENE_GROUND_OPTIONS,
  SCENE_SHADOW_OPTIONS,
  SCENE_PLATFORM_STEP,
  MIN_SCENE_PLATFORM_THICKNESS,
  MAX_SCENE_PLATFORM_THICKNESS,
  MIN_SCENE_PLATFORM_PADDING,
  MAX_SCENE_PLATFORM_PADDING,
  SCENE_COLOR_OPTIONS,
  CITYSCAPE_COLOR_OPTIONS,
} from '../../constants/scene';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlRow } from '../components/layout/ControlRow';
import { Select } from '../components/ui/select/Select';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { Slider } from '../components/ui/Slider';
import { SurfaceHeightControls } from './SurfaceHeightControls';
import { PlanetControls } from './PlanetControls';

export function SceneSection() {
  const form = useInstrumentStore((state) => state.sceneForm);
  const setForm = useInstrumentStore((state) => state.setSceneForm);
  const surface = useInstrumentStore((state) => state.surfaceType);
  const setSurface = useInstrumentStore((state) => state.setSurfaceType);
  const planetSurface = useInstrumentStore((state) => state.planetSurfaceType);
  const setPlanetSurface = useInstrumentStore((state) => state.setPlanetSurfaceType);
  const smoothSurface = (form === 'planet' ? planetSurface : surface) === 'smooth';
  const smoothness = useInstrumentStore((state) => state.surfaceSmoothness);
  const setSmoothness = useInstrumentStore((state) => state.setSurfaceSmoothness);
  const colorMode = useInstrumentStore((state) => {
    if (state.sceneClayEnabled) return 'clay';
    return state.sceneForm === 'plane' && state.surfaceType === 'columns'
      ? 'cells' : state.surfaceColorMode;
  });
  const setColorMode = useInstrumentStore((state) => state.setSceneColorMode);
  const colorSmoothness = useInstrumentStore((state) => state.surfaceColorSmoothness);
  const setColorSmoothness = useInstrumentStore((state) => state.setSurfaceColorSmoothness);
  const groundMode = useInstrumentStore((state) => state.sceneGroundMode);
  const setGroundMode = useInstrumentStore((state) => state.setSceneGroundMode);
  const thickness = useInstrumentStore((state) => state.scenePlatformThickness);
  const padding = useInstrumentStore((state) => state.scenePlatformPadding);
  const setThickness = useInstrumentStore((state) => state.setScenePlatformThickness);
  const setPadding = useInstrumentStore((state) => state.setScenePlatformPadding);
  const shadowQuality = useInstrumentStore((state) => state.sceneShadowQuality);
  const setShadowQuality = useInstrumentStore((state) => state.setSceneShadowQuality);

  return (
    <CollapsibleSection
      sectionId="scene"
      title="Scene"
      controls={[
        {
          id: 'scene-form',
          visibility: 'collapsed',
          content: <ToolbarSelect ariaLabel="Scene form" options={SCENE_FORM_OPTIONS} value={form} onChange={setForm} />,
        },
        {
          id: 'surface-type',
          visibility: 'collapsed',
          content: form === 'planet'
            ? <ToolbarSelect ariaLabel="Surface type" options={PLANET_SURFACE_OPTIONS} value={planetSurface} onChange={setPlanetSurface} />
            : <ToolbarSelect ariaLabel="Surface type" options={SURFACE_OPTIONS} value={surface} onChange={setSurface} />,
        },
      ]}
    >
      <ControlFieldRow label="Form">
        <Select ariaLabel="Scene form" options={SCENE_FORM_OPTIONS} value={form} onChange={setForm} />
      </ControlFieldRow>
      <ControlFieldRow label="Surface">
        {form === 'planet'
          ? <Select ariaLabel="Surface type" options={PLANET_SURFACE_OPTIONS} value={planetSurface} onChange={setPlanetSurface} />
          : <Select ariaLabel="Surface type" options={SURFACE_OPTIONS} value={surface} onChange={setSurface} />}
      </ControlFieldRow>
      {form === 'planet' && <PlanetControls />}
      {(form === 'plane' || smoothSurface) && (
        <>
          {smoothSurface && (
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
          )}
          <ControlFieldRow label="Color">
            <Select
              ariaLabel="Scene color"
              title={colorMode === 'auto-blend' ? 'Uses the height smoothing amount' : undefined}
              options={smoothSurface ? SCENE_COLOR_OPTIONS : CITYSCAPE_COLOR_OPTIONS}
              value={colorMode}
              onChange={setColorMode}
            />
          </ControlFieldRow>
          {smoothSurface && colorMode === 'blended' && (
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
          )}
          {form === 'plane' && (
            <>
              <ControlFieldRow label="Ground">
                <Select
                  ariaLabel="Ground"
                  options={SCENE_GROUND_OPTIONS}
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
              )}
            </>
          )}
          <ControlFieldRow label="Shadows">
            <Select
              ariaLabel="Shadows"
              options={SCENE_SHADOW_OPTIONS}
              value={shadowQuality}
              onChange={setShadowQuality}
            />
          </ControlFieldRow>
          <SurfaceHeightControls />
        </>
      )}
    </CollapsibleSection>
  );
}
