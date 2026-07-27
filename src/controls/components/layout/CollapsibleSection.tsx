import { Lock, Shuffle, Unlock } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { useUiStore, type ControlSectionId } from '../../../state/useUiStore';
import {
  SectionHeading,
  type SectionHeadingAction,
  type SectionHeadingContextAction,
  type SectionHeadingTitleAction,
  type SectionHeadingTitleControl,
} from './SectionHeading';
import './CollapsibleSection.css';

type CollapsibleSectionButton = SectionHeadingAction & {
  hidden?: boolean;
};

export type CollapsibleSectionProps = {
  children: ReactNode;
  sectionId: ControlSectionId;
  title: string;
  buttons?: readonly CollapsibleSectionButton[];
  className?: string;
  lock?: {
    isLocked: boolean;
    label: string;
    onToggle: () => void;
  };
  randomize?: {
    label: string;
    onClick: () => void;
  };
  titleAction?: SectionHeadingTitleAction;
  titleContextAction?: SectionHeadingContextAction;
};

export function CollapsibleSection({
  children,
  buttons,
  className,
  lock,
  randomize,
  sectionId,
  title,
  titleAction,
  titleContextAction,
}: CollapsibleSectionProps) {
  const contentId = useId();
  const isCollapsed = useUiStore((state) => state.collapsedSections[sectionId]);
  const toggleSectionCollapsed = useUiStore(
    (state) => state.toggleSectionCollapsed,
  );
  const prefersReducedMotion = useReducedMotion();
  const layoutTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.22, ease: 'easeOut' as const };
  const contentTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: 'easeOut' as const };
  const titleControl: SectionHeadingTitleControl = titleAction
    ? {
        type: 'action',
        ...titleAction,
      }
    : {
        type: 'collapse',
        controlsId: contentId,
        contextAction: titleContextAction,
        isCollapsed,
        onToggle: () => toggleSectionCollapsed(sectionId),
      };
  const showsContent = titleControl.type === 'collapse' && !isCollapsed;
  const actions = createHeadingActions(buttons, randomize, lock);
  const classes = [
    'control-group',
    className,
    showsContent ? '' : 'is-collapsed',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.section
      layout="position"
      className={classes}
      transition={layoutTransition}
    >
      <SectionHeading
        actions={actions}
        title={title}
        titleControl={titleControl}
      />

      <AnimatePresence initial={false}>
        {showsContent && (
          <motion.div
            id={contentId}
            className="control-group-content"
            initial={{ height: 0, opacity: 0, y: -4 }}
            animate={{ height: 'auto', opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -4 }}
            transition={contentTransition}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function createHeadingActions(
  buttons: readonly CollapsibleSectionButton[] | undefined,
  randomize: CollapsibleSectionProps['randomize'],
  lock: CollapsibleSectionProps['lock'],
): SectionHeadingAction[] {
  const actions: SectionHeadingAction[] = (buttons ?? []).filter(
    (button) => !button.hidden,
  );

  if (randomize) {
    actions.push({
      icon: Shuffle,
      id: 'section-randomize',
      label: randomize.label,
      onClick: randomize.onClick,
    });
  }

  if (lock) {
    actions.push({
      icon: Unlock,
      id: 'section-lock',
      label: `Lock ${lock.label}`,
      onToggle: lock.onToggle,
      pressed: lock.isLocked,
      pressedIcon: Lock,
      pressedLabel: `Unlock ${lock.label}`,
    });
  }

  return actions;
}
