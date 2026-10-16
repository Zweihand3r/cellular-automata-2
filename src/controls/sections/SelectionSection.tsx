import { Scan } from 'lucide-react';
import { useGridSelectionStore } from '../../state/useGridSelectionStore';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { SelectionPreview } from '../components/domain/selection/SelectionPreview';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Button } from '../components/ui/Button';
import { Switch } from '../components/ui/Switch';

export function SelectionSection() {
  const enabled = useInstrumentStore((state) => state.activeCanvasTool === 'selection');
  const bounds = useGridSelectionStore((state) => state.bounds);
  const toggleCanvasTool = useInstrumentStore((state) => state.toggleCanvasTool);
  const clearSelection = useGridSelectionStore((state) => state.clearSelection);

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
      {bounds && (
        <ControlSummary
          title={`${bounds.width} × ${bounds.height} cells`}
          detail={`Origin: ${bounds.x}, ${bounds.y} (bottom-left)`}
        >
          <Button onClick={clearSelection}>Clear</Button>
        </ControlSummary>
      )}
      <SelectionPreview />
    </CollapsibleSection>
  );
}
