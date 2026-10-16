import { ArrowLeft, X } from 'lucide-react';
import { ToolbarButton } from '../../ui/ToolbarButton';
import './SelectionToolbarContext.css';

export function SelectionToolbarContext({
  canClear,
  onClear,
  onRequestClose,
}: {
  canClear: boolean;
  onClear: () => void;
  onRequestClose: (restoreFocus?: boolean) => void;
}) {
  return (
    <div
      aria-label="Selection controls"
      className="selection-toolbar-context"
      role="group"
    >
      <ToolbarButton
        disabled={!canClear}
        label="Clear selection"
        text="Clear selection"
        onClick={(event) => {
          onClear();
          onRequestClose(event.detail === 0);
        }}
      >
        <X aria-hidden="true" size={18} strokeWidth={2.25} />
      </ToolbarButton>
      <ToolbarButton
        label="Return to main toolbar"
        onClick={(event) => onRequestClose(event.detail === 0)}
      >
        <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
      </ToolbarButton>
    </div>
  );
}
