import type { ReactNode } from 'react';
import type { ControlSectionId } from '../../state/useUiStore';
import { CollapsibleSection } from './CollapsibleSection';
import './RandomizerTargetSection.css';

export function RandomizerTargetSection({
  children,
  isLocked,
  randomizeLabel,
  sectionId,
  title,
  onLockToggle,
  onRandomize,
}: {
  children?: ReactNode;
  isLocked: boolean;
  randomizeLabel?: string;
  sectionId: ControlSectionId;
  title: string;
  onLockToggle: () => void;
  onRandomize?: () => void;
}) {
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
        onToggle: onLockToggle,
      }}
      title={title}
    >
      {children ?? <div className="randomizer-target-empty" />}
    </CollapsibleSection>
  );
}
