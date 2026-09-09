import { EyeOff } from 'lucide-react';
import { ControlOverrideNote } from '../../layout/ControlOverrideNote';
import { Button } from '../../ui/Button';
import './NoVisibleCellColorsNotice.css';

export type NoVisibleCellColorsNoticeProps = {
  onShowAlive: () => void;
};

export function NoVisibleCellColorsNotice({
  onShowAlive,
}: NoVisibleCellColorsNoticeProps) {
  return (
    <ControlOverrideNote
      className="no-visible-cell-colors-notice"
      role="status"
    >
      <span className="no-visible-cell-colors-message">
        <EyeOff aria-hidden="true" strokeWidth={2.4} />
        <span>No cell colors visible</span>
      </span>
      <Button
        className="no-visible-cell-colors-action"
        variant="primary"
        onClick={onShowAlive}
      >
        Show Alive
      </Button>
    </ControlOverrideNote>
  );
}
