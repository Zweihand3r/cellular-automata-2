import { Ellipsis } from 'lucide-react';
import { useGridSelectionStore } from '../../../../state/useGridSelectionStore';
import { Button } from '../../ui/Button';
import { PopoverTrigger } from '../../ui/PopoverTrigger';
import { SelectionActionsContent } from './SelectionActionsContent';
import './SelectionActionsPopover.css';

export function SelectionActionsPopover() {
  const hasSelection = useGridSelectionStore((state) => state.bounds !== null);
  return (
    <PopoverTrigger popoverLabel="Selection actions" popoverClassName="selection-actions-popover"
      renderTrigger={({ triggerRef, ariaControls, ariaExpanded, ariaHasPopup, disabled, onClick, onContextMenu }) => (
        <Button ref={triggerRef} aria-label="Selection actions" title="Selection actions"
          aria-controls={ariaControls} aria-expanded={ariaExpanded} aria-haspopup={ariaHasPopup}
          disabled={disabled || (!ariaExpanded && !hasSelection)}
          icon={<Ellipsis aria-hidden="true" size={14} strokeWidth={2.4} />}
          onClick={onClick} onContextMenu={onContextMenu} />
      )}>
      {({ closePopover }) => <SelectionActionsContent closePopover={closePopover} />}
    </PopoverTrigger>
  );
}
