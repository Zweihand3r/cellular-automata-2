import { Lock, Unlock } from 'lucide-react';
import { useRandomizerStore, type RandomizerLockSection } from '../../../state/useRandomizerStore';
import {
  ControlSummaryCopy,
  ControlSummaryDetail,
} from '../../components/ControlSummary';
import { Toggle } from '../../components/Toggle';
import './RandomizerFieldLock.css';

type RandomizerFieldLockProps = {
  lockTarget: RandomizerLockSection;
  title: string;
  value: string;
  detail?: string;
  disabled?: boolean;
};

export function RandomizerFieldLock({
  detail,
  disabled = false,
  lockTarget,
  title,
  value,
}: RandomizerFieldLockProps) {
  const isLocked = useRandomizerStore((state) => state.locks[lockTarget]);
  const toggleRandomizerLock = useRandomizerStore((state) => state.toggleRandomizerLock);
  const LockIcon = isLocked ? Lock : Unlock;

  return (
    <div
      aria-disabled={disabled}
      className={`randomizer-field-lock${disabled ? ' is-disabled' : ''}`}
    >
      <ControlSummaryCopy className="randomizer-field-label">
        <span>{title}</span>
        {detail && <ControlSummaryDetail>{detail}</ControlSummaryDetail>}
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
          onToggle={() => toggleRandomizerLock(lockTarget)}
        />
      </div>
    </div>
  );
}
