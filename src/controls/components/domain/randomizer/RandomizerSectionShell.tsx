import type { ReactNode } from 'react';
import type { ControlSectionId } from '../../../../state/useUiStore';
import { CollapsibleSection } from '../../layout/CollapsibleSection';
import './RandomizerSectionShell.css';

export function RandomizerSectionShell({
  children,
  isLocked,
  randomizeLabel,
  sectionId,
  title,
  onLockToggle,
  onRandomize,
}: {
  children?: ReactNode;
  isLocked?: boolean;
  randomizeLabel?: string;
  sectionId: ControlSectionId;
  title: string;
  onLockToggle?: () => void;
  onRandomize?: () => void;
}) {
  return (
    <CollapsibleSection
      className="randomizer-section-shell"
      sectionId={sectionId}
      randomize={
        randomizeLabel && onRandomize
          ? {
              label: randomizeLabel,
              onClick: onRandomize,
            }
          : undefined
      }
      lock={
        isLocked !== undefined && onLockToggle
          ? {
              isLocked,
              label: `${title} randomizer`,
              onToggle: onLockToggle,
            }
          : undefined
      }
      title={title}
    >
      {children ?? <div className="randomizer-section-shell-empty" />}
    </CollapsibleSection>
  );
}
