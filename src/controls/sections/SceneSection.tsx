import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { Select } from '../components/ui/select/Select';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { LandscapeControls } from './LandscapeControls';

const SCENE_OPTIONS = [
  { value: 'landscape', label: 'Landscape' },
] as const;

export function SceneSection() {
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const setDisplayMode = useInstrumentStore((state) => state.setDisplayMode);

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
      ]}
    >
      <ControlFieldRow label="Type">
        <Select ariaLabel="Scene type" options={SCENE_OPTIONS} value={displayMode} onChange={setDisplayMode} />
      </ControlFieldRow>
      {displayMode === 'landscape' && <LandscapeControls />}
    </CollapsibleSection>
  );
}
