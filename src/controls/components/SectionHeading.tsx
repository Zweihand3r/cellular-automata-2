import { Lock, Shuffle, Unlock, type LucideIcon } from 'lucide-react';
import { IconButton } from './IconButton';
import { ToggleIconButton } from './ToggleIconButton';

export type SectionHeadingProps = {
  icon: LucideIcon;
  children: string;
  randomize?: {
    label: string;
    onClick: () => void;
  };
  lock?: {
    isLocked: boolean;
    label: string;
    onToggle: () => void;
  };
};

export function SectionHeading({
  icon: Icon,
  children,
  randomize,
  lock,
}: SectionHeadingProps) {
  const LockIcon = lock?.isLocked ? Lock : Unlock;
  const lockLabel = lock
    ? `Lock ${lock.label}`
    : '';
  const unlockLabel = lock
    ? `Unlock ${lock.label}`
    : '';

  return (
    <h2 className="section-heading">
      <span className="section-heading-title">
        <Icon
          aria-hidden="true"
          size={14}
          strokeWidth={2.25}
        />
        <span>{children}</span>
      </span>
      {(randomize || lock) && (
        <span className="section-heading-actions">
          {randomize && (
            <IconButton
              label={randomize.label}
              size={26}
              onClick={randomize.onClick}
            >
              <Shuffle size={14} strokeWidth={2.4} />
            </IconButton>
          )}
          {lock && (
            <ToggleIconButton
              label={lockLabel}
              pressed={lock.isLocked}
              pressedLabel={unlockLabel}
              pressedChildren={<Lock size={14} strokeWidth={2.4} />}
              size={26}
              onToggle={lock.onToggle}
            >
              <LockIcon size={14} strokeWidth={2.4} />
            </ToggleIconButton>
          )}
        </span>
      )}
    </h2>
  );
}
