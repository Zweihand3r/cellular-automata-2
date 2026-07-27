import { Lock, Unlock } from 'lucide-react';
import {
  ControlSummaryCopy,
  ControlSummaryDetail,
} from '../../layout/ControlSummary';
import { Toggle } from '../../ui/Toggle';
import './RandomizerFieldLockControl.css';

export function RandomizerFieldLockControl({
  detail,
  disabled = false,
  isLocked,
  title,
  value,
  onToggle,
}: {
  detail?: string;
  disabled?: boolean;
  isLocked: boolean;
  title: string;
  value: string;
  onToggle: () => void;
}) {
  const LockIcon = isLocked ? Lock : Unlock;

  return (
    <div
      aria-disabled={disabled}
      className={`randomizer-field-lock${disabled ? ' is-disabled' : ''}`}
    >
      <ControlSummaryCopy className="randomizer-field-label">
        <span>{title}</span>
        {detail && (
          <ControlSummaryDetail>{detail}</ControlSummaryDetail>
        )}
      </ControlSummaryCopy>
      <div className="randomizer-field-lock-controls">
        <span className="randomizer-field-value">{value}</span>
        <Toggle
          aria-label={disabled
            ? `${title} unavailable`
            : isLocked
              ? `Unlock ${title}`
              : `Lock ${title}`}
          disabled={disabled}
          icon={<LockIcon size={18} strokeWidth={2.25} />}
          pressed={isLocked}
          pressedIcon={<Lock size={18} strokeWidth={2.25} />}
          onToggle={onToggle}
        />
      </div>
    </div>
  );
}
