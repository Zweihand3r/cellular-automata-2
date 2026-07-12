import { useId, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { useUiStore, type ControlSectionId } from '../../state/useUiStore';
import { SectionHeading, type SectionHeadingProps } from './SectionHeading';

export type CollapsibleSectionProps = {
  children: ReactNode;
  icon: LucideIcon;
  sectionId: ControlSectionId;
  title: string;
  buttons?: SectionHeadingProps['buttons'];
  className?: string;
  lock?: SectionHeadingProps['lock'];
  randomize?: SectionHeadingProps['randomize'];
  titleAction?: SectionHeadingProps['titleAction'];
  titleContextAction?: SectionHeadingProps['titleContextAction'];
};

export function CollapsibleSection({
  children,
  buttons,
  className,
  icon,
  lock,
  randomize,
  sectionId,
  title,
  titleAction,
  titleContextAction,
}: CollapsibleSectionProps) {
  const contentId = useId();
  const isCollapsed = useUiStore((state) => state.collapsedSections[sectionId]);
  const toggleSectionCollapsed = useUiStore((state) => state.toggleSectionCollapsed);
  const prefersReducedMotion = useReducedMotion();
  const layoutTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.22, ease: 'easeOut' as const };
  const contentTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: 'easeOut' as const };
  const classes = ['control-group', className, isCollapsed ? 'is-collapsed' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <motion.section
      layout="position"
      className={classes}
      transition={layoutTransition}
    >
      <SectionHeading
        buttons={buttons}
        collapseControlsId={contentId}
        icon={icon}
        isCollapsed={isCollapsed}
        lock={lock}
        randomize={randomize}
        titleAction={titleAction}
        titleContextAction={titleContextAction}
        // SectionHeading owns titleAction click behavior; keep collapse wiring here unconditional.
        onToggleCollapse={() => toggleSectionCollapsed(sectionId)}
      >
        {title}
      </SectionHeading>

      <AnimatePresence initial={false}>
        {!isCollapsed && (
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
