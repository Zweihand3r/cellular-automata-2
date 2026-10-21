import { Plus } from 'lucide-react';
import { useGridSelectionStore } from '../../../../state/useGridSelectionStore';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { useUserPatternStore } from '../../../../state/useUserPatternStore';
import { PopoverTrigger } from '../../ui/PopoverTrigger';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { UserPatternCaptureForm } from './UserPatternCaptureForm';
import './UserPatternCapturePopover.css';

type UserPatternCapturePopoverProps = {
  iconOnly?: boolean;
};

export function UserPatternCapturePopover({ iconOnly = false }: UserPatternCapturePopoverProps) {
  const hasSelection = useGridSelectionStore((state) => state.bounds !== null);
  const flat = useInstrumentStore((state) => state.displayMode === 'flat');
  const busy = useUserPatternStore((state) => state.busy);
  const canCapture = hasSelection && flat && !busy;
  return (
    <PopoverTrigger
      popoverLabel="Save selection as pattern"
      popoverClassName="user-pattern-capture-popover"
      renderTrigger={({ triggerRef, ariaControls, ariaExpanded, ariaHasPopup, disabled, onClick, onContextMenu }) => (
        <ToolbarButton
          ref={triggerRef}
          ariaControls={ariaControls}
          ariaExpanded={ariaExpanded}
          ariaHasPopup={ariaHasPopup}
          disabled={disabled || (!ariaExpanded && !canCapture)}
          label="Add pattern from selection"
          title={canCapture || ariaExpanded ? 'Add pattern from selection' : 'Select an area in the flat grid first'}
          size={26}
          text={iconOnly ? undefined : 'Add'}
          onClick={onClick}
          onContextMenu={onContextMenu}
        >
          <Plus aria-hidden="true" size={14} strokeWidth={2.4} />
        </ToolbarButton>
      )}
    >
      {({ closePopover }) => <UserPatternCaptureForm closePopover={closePopover} />}
    </PopoverTrigger>
  );
}
