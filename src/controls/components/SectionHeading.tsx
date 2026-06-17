import { Lock, Shuffle, Unlock, type LucideIcon } from 'lucide-react';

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
    ? `${lock.isLocked ? 'Unlock' : 'Lock'} ${lock.label}`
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
            <button
              type="button"
              className="section-heading-button section-randomize-button"
              aria-label={randomize.label}
              data-tooltip={randomize.label}
              title={randomize.label}
              onClick={randomize.onClick}
            >
              <Shuffle size={14} strokeWidth={2.4} />
            </button>
          )}
          {lock && (
            <button
              type="button"
              className={`section-heading-button section-lock-button ${lock.isLocked ? 'is-locked' : ''}`}
              aria-label={lockLabel}
              aria-pressed={lock.isLocked}
              data-tooltip={lockLabel}
              title={lockLabel}
              onClick={lock.onToggle}
            >
              <LockIcon size={14} strokeWidth={2.4} />
            </button>
          )}
        </span>
      )}
    </h2>
  );
}
