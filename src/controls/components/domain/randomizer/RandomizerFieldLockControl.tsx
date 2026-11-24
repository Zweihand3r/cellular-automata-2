import { Lock, Unlock } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  ControlSummaryCopy,
  ControlSummaryDetail,
} from '../../layout/ControlSummary';
import { Toggle } from '../../ui/Toggle';
import './RandomizerFieldLockControl.css';

// Field locks are never disabled. A lock on a field the current state ignores
// usually waits until that field is next used; callers put any immediate side
// effect in the detail (Variant also locks Mode).
export function RandomizerFieldLockControl({
  detail,
  isLocked,
  title,
  value,
  onToggle,
}: {
  detail?: string;
  isLocked: boolean;
  title: string;
  value: ReactNode;
  onToggle: () => void;
}) {
  const LockIcon = isLocked ? Lock : Unlock;

  return (
    <div className="randomizer-field-lock">
      <ControlSummaryCopy className="randomizer-field-label">
        <span>{title}</span>
        {detail && (
          <ControlSummaryDetail>{detail}</ControlSummaryDetail>
        )}
      </ControlSummaryCopy>
      <div className="randomizer-field-lock-controls">
        <span className="randomizer-field-value">{value}</span>
        <Toggle
          aria-label={isLocked ? `Unlock ${title}` : `Lock ${title}`}
          icon={<LockIcon size={18} strokeWidth={2.25} />}
          pressed={isLocked}
          pressedIcon={<Lock size={18} strokeWidth={2.25} />}
          onToggle={onToggle}
        />
      </div>
    </div>
  );
}
