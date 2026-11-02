import { Settings2 } from 'lucide-react';
import { SCENE_FORM_OPTIONS } from '../../constants/scene';
import { selectScenePlain, useInstrumentStore } from '../../state/useInstrumentStore';
import { SurfaceToolbarControl } from '../components/domain/scene/SurfaceControl';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { Button } from '../components/ui/Button';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { ToolbarToggle } from '../components/ui/ToolbarToggle';
import { CompactSurfaceHeights } from './scene/CompactSurfaceHeights';
import { PlanetAtmosphereControl, PlanetSpinControl } from './scene/PlanetControls';
import {
  SceneBlendControl,
  SceneColorControl,
  SceneFormControl,
  SceneGroundControl,
  SceneSmoothnessControl,
  SceneSurfaceControl,
} from './scene/SceneControls';

export type SceneSectionProps = {
  onSceneEditorOpen: () => void;
};

/**
 * The most-used Scene controls. Platform size, shadows, the planet background,
 * and the full height editors live in the Scene editor.
 */
export function SceneSection({ onSceneEditorOpen }: SceneSectionProps) {
  const form = useInstrumentStore((state) => state.sceneForm);
  const setForm = useInstrumentStore((state) => state.setSceneForm);
  const plain = useInstrumentStore(selectScenePlain);
  const clay = useInstrumentStore((state) => state.sceneClayEnabled);
  const setClay = useInstrumentStore((state) => state.setSceneClayEnabled);

  return (
    <CollapsibleSection
      sectionId="scene"
      title="Scene"
      titleContextAction={{
        label: 'Open scene editor',
        onClick: onSceneEditorOpen,
      }}
      controls={[
        {
          id: 'scene-form',
          visibility: 'collapsed',
          content: <ToolbarSelect ariaLabel="Scene form" options={SCENE_FORM_OPTIONS} value={form} onChange={setForm} />,
        },
        {
          id: 'surface-type',
          visibility: 'collapsed',
          content: <SurfaceToolbarControl />,
        },
        ...(plain ? [] : [{
          id: 'scene-clay',
          visibility: 'collapsed' as const,
          content: (
            <ToolbarToggle
              label="Use clay"
              pressed={clay}
              pressedLabel="Use palette colors"
              text="Clay"
              onToggle={() => setClay(!clay)}
            >
              {null}
            </ToolbarToggle>
          ),
        }]),
      ]}
    >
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
      {form === 'planet' && (
        <>
          <PlanetAtmosphereControl />
          <PlanetSpinControl />
        </>
      )}
      {!plain && <CompactSurfaceHeights />}
      <Button
        fullWidth
        icon={<Settings2 size={14} strokeWidth={2.4} />}
        onClick={onSceneEditorOpen}
      >
        Open scene editor
      </Button>
    </CollapsibleSection>
  );
}
