import { Scan } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { SelectionInspectionControls } from '../components/domain/selection/SelectionInspectionControls';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { Switch } from '../components/ui/Switch';

export function SelectionSection() {
  const enabled = useInstrumentStore((state) => state.activeCanvasTool === 'selection');
  const toggleCanvasTool = useInstrumentStore((state) => state.toggleCanvasTool);

  return (
    <CollapsibleSection
      sectionId="selection"
      title="Selection"
      controls={[{
        id: 'selection-cursor',
        icon: Scan,
        label: 'Enable selection cursor',
        pressed: enabled,
        pressedLabel: 'Disable selection cursor',
        visibility: 'collapsed',
        onToggle: () => toggleCanvasTool('selection'),
      }]}
    >
      <Switch
        checked={enabled}
        label="Selection cursor"
        summary={enabled ? 'Drag to select, drag inside to move.' : undefined}
        onChange={() => toggleCanvasTool('selection')}
      />
      <SelectionInspectionControls />
    </CollapsibleSection>
  );
}
