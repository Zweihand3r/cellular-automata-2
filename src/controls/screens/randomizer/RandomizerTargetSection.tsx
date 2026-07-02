import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { RandomizerLockSection } from '../../../state/useRandomizerStore';
import type { ControlSectionId } from '../../../state/useUiStore';
import { CollapsibleSection } from '../../components/CollapsibleSection';

type RandomizerTargetSectionProps = {
  children?: ReactNode;
  icon: LucideIcon;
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
  icon,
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
      icon={icon}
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
