import { RotateCcw } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { Select } from '../components/ui/select/Select';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { LandscapeControls } from './LandscapeControls';

const VIEW_OPTIONS = [
  { value: 'landscape', label: 'Landscape' },
] as const;

export function ViewSection() {
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const setDisplayMode = useInstrumentStore((state) => state.setDisplayMode);
  const resetCamera = useInstrumentStore((state) => state.resetLandscapeCamera);

  return (
    <CollapsibleSection
      sectionId="view"
      title="View"
      controls={[
        {
          id: 'view-mode',
          visibility: 'collapsed',
          content: <ToolbarSelect ariaLabel="2.5D view type" options={VIEW_OPTIONS} value={displayMode} onChange={setDisplayMode} />,
        },
        ...(displayMode === 'landscape' ? [{
          id: 'landscape-camera-reset',
          visibility: 'collapsed' as const,
          icon: RotateCcw,
          label: 'Reset landscape camera',
          onClick: resetCamera,
        }] : []),
      ]}
    >
      <ControlFieldRow label="Type">
        <Select ariaLabel="2.5D view type" options={VIEW_OPTIONS} value={displayMode} onChange={setDisplayMode} />
      </ControlFieldRow>
      {displayMode === 'landscape' && <LandscapeControls />}
    </CollapsibleSection>
  );
}
