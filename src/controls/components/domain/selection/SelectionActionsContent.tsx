import { Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useGridSelectionStore } from '../../../../state/useGridSelectionStore';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useUserPatternStore } from '../../../../state/useUserPatternStore';
import { ControlPopover, type ControlPopoverButtonItem } from '../../ui/control-popover/ControlPopover';
import type { PopoverTriggerContentRenderProps } from '../../ui/PopoverTrigger';
import { UserPatternCaptureForm } from '../patterns/UserPatternCaptureForm';

export function SelectionActionsContent({
  closePopover,
  includeClear = false,
}: PopoverTriggerContentRenderProps & { includeClear?: boolean }) {
  const [addingPattern, setAddingPattern] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const hasSelection = useGridSelectionStore((state) => state.bounds !== null);
  const clearSelection = useGridSelectionStore((state) => state.clearSelection);
  const flat = useInstrumentStore((state) => state.displayMode === 'flat');
  const busy = useUserPatternStore((state) => state.busy);

  useEffect(() => {
    actionsRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }, []);

  if (addingPattern) return <UserPatternCaptureForm closePopover={closePopover} />;

  const items: ControlPopoverButtonItem[] = [{
    id: 'add-pattern-from-selection',
    type: 'button',
    appearance: 'navigation',
    closeOnSelect: false,
    icon: <Plus aria-hidden="true" size={14} strokeWidth={2.2} />,
    label: 'Add to patterns…',
    disabled: !hasSelection || !flat || busy,
    onSelect: () => setAddingPattern(true),
  }];

  if (includeClear) items.push({
    id: 'clear-selection',
    type: 'button',
    icon: <X aria-hidden="true" size={14} strokeWidth={2.2} />,
    label: 'Clear selection',
    disabled: !hasSelection,
    onSelect: clearSelection,
  });

  return <div ref={actionsRef}>
    <ControlPopover groups={[{ id: 'selection-actions', items }]} onRequestClose={() => closePopover()} />
  </div>;
}
