import { useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { SectionHeading, type SectionHeadingProps } from './SectionHeading';

export type CollapsibleSectionProps = {
  children: ReactNode;
  icon: LucideIcon;
  title: string;
  className?: string;
  defaultCollapsed?: boolean;
  lock?: SectionHeadingProps['lock'];
  randomize?: SectionHeadingProps['randomize'];
  titleAction?: SectionHeadingProps['titleAction'];
};

export function CollapsibleSection({
  children,
  className,
  defaultCollapsed = false,
  icon,
  lock,
  randomize,
  title,
  titleAction,
}: CollapsibleSectionProps) {
  const contentId = useId();
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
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
        collapseControlsId={contentId}
        icon={icon}
        isCollapsed={isCollapsed}
        lock={lock}
        randomize={randomize}
        titleAction={titleAction}
        onToggleCollapse={() => setIsCollapsed((collapsed) => !collapsed)}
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
