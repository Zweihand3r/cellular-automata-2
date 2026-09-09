import { Lock, Shuffle, Unlock } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  useId,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { useUiStore, type ControlSectionId } from '../../../state/useUiStore';
import {
  SectionHeading,
  type SectionHeadingControl,
  type SectionHeadingContextAction,
  type SectionHeadingTitleAction,
  type SectionHeadingTitleControl,
} from './SectionHeading';
import './CollapsibleSection.css';

type CollapsibleSectionControl = SectionHeadingControl & {
  hidden?: boolean;
  visibility?: 'always' | 'collapsed';
};

export type CollapsibleSectionProps = {
  children: ReactNode;
  sectionId: ControlSectionId;
  title: string;
  className?: string;
  collapsedTitleAccessory?: ReactNode;
  controls?: readonly CollapsibleSectionControl[];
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

type CollapsibleSectionStackProps = ComponentPropsWithoutRef<'div'> & {
  variant?: 'panel' | 'nested';
};

export function CollapsibleSectionStack({
  className,
  variant = 'panel',
  ...props
}: CollapsibleSectionStackProps) {
  const classes = [
    'collapsible-section-stack',
    variant === 'nested' ? 'is-nested' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={classes} {...props} />;
}

export function CollapsibleSection({
  children,
  className,
  collapsedTitleAccessory,
  controls,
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
  const headingControls = createHeadingControls(
    controls,
    randomize,
    lock,
    showsContent,
  );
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
      <div className="section-heading-surface">
        <SectionHeading
          controls={headingControls}
          title={title}
          titleAccessory={
            titleControl.type === 'collapse' && isCollapsed
              ? collapsedTitleAccessory
              : undefined
          }
          titleControl={titleControl}
        />
      </div>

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
            <div className="control-group-content-inner">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function createHeadingControls(
  controls: readonly CollapsibleSectionControl[] | undefined,
  randomize: CollapsibleSectionProps['randomize'],
  lock: CollapsibleSectionProps['lock'],
  isExpanded: boolean,
): SectionHeadingControl[] {
  const headingControls: SectionHeadingControl[] = (controls ?? []).filter(
    (control) => (
      !control.hidden &&
      (control.visibility !== 'collapsed' || !isExpanded)
    ),
  );

  if (randomize) {
    headingControls.push({
      icon: Shuffle,
      id: 'section-randomize',
      label: randomize.label,
      onClick: randomize.onClick,
    });
  }

  if (lock) {
    headingControls.push({
      icon: Unlock,
      id: 'section-lock',
      label: `Lock ${lock.label}`,
      onToggle: lock.onToggle,
      pressed: lock.isLocked,
      pressedIcon: Lock,
      pressedLabel: `Unlock ${lock.label}`,
    });
  }

  return headingControls;
}
