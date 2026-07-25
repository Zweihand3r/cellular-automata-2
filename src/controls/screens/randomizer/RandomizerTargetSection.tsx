import type { ReactNode } from 'react';
import type { RandomizerLockSection } from '../../../state/useRandomizerStore';
import type { ControlSectionId } from '../../../state/useUiStore';
import { CollapsibleSection } from '../../components/CollapsibleSection';
import './RandomizerTargetSection.css';

type RandomizerTargetSectionProps = {
  children?: ReactNode;
  isLocked: boolean;
  lockSection: RandomizerLockSection;
  randomizeLabel?: string;
  sectionId: ControlSectionId;
  title: string;
  onLockToggle: (section: RandomizerLockSection) => void;
  onRandomize?: () => void;
};

export function RandomizerTargetSection({
  children,
  isLocked,
  lockSection,
  randomizeLabel,
  sectionId,
  title,
  onLockToggle,
  onRandomize,
}: RandomizerTargetSectionProps) {
  return (
    <CollapsibleSection
      className="randomizer-target-section"
      sectionId={sectionId}
      randomize={
        randomizeLabel && onRandomize
          ? {
              label: randomizeLabel,
              onClick: onRandomize,
            }
          : undefined
      }
      lock={{
        isLocked,
        label: `${title} randomizer`,
        onToggle: () => onLockToggle(lockSection),
      }}
      title={title}
    >
      {children ?? <div className="randomizer-target-empty" />}
    </CollapsibleSection>
  );
}
