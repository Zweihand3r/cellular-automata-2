import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Children, forwardRef, type ReactNode } from 'react';
import { ScreenBackButton } from './ScreenBackButton';
import './PanelScreenHeader.css';

export type PanelScreenHeaderProps = {
  title: ReactNode;
  actions?: ReactNode;
  className?: string;
  onBack?: () => void;
  subtitle?: ReactNode;
  titleClassName?: string;
};

export function PanelScreenHeader({
  actions,
  className,
  onBack,
  subtitle,
  title,
  titleClassName,
}: PanelScreenHeaderProps) {
  const headerClassName = ['panel-screen-header', className].filter(Boolean).join(' ');
  const headingClassName = ['panel-screen-heading', onBack ? 'has-back' : '']
    .filter(Boolean)
    .join(' ');
  const titleClassNames = ['panel-screen-title', titleClassName].filter(Boolean).join(' ');
  const prefersReducedMotion = useReducedMotion();
  const actionTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: 'easeOut' as const };
  const actionItems = Children.toArray(actions);

  return (
    <div className={headerClassName}>
      <div className={headingClassName}>
        {onBack && <ScreenBackButton onBack={onBack} />}
        <motion.div
          className={titleClassNames}
          layout
          transition={actionTransition}
        >
          <div className="panel-screen-title-content">
            {title}
          </div>
          {subtitle && (
            <span className="panel-screen-subtitle">
              {subtitle}
            </span>
          )}
        </motion.div>
      </div>
      <motion.div className="panel-screen-actions" layout transition={actionTransition}>
        <AnimatePresence initial={false} mode="popLayout">
          {actionItems.map((action, index) => (
            <PanelScreenActionSlot
              key={`screen-action-${index}`}
              transition={actionTransition}
            >
              {action}
            </PanelScreenActionSlot>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

type PanelScreenActionSlotProps = {
  children: ReactNode;
  transition: { duration: number; ease?: 'easeOut' };
};

const PanelScreenActionSlot = forwardRef<HTMLSpanElement, PanelScreenActionSlotProps>(
  function PanelScreenActionSlot({ children, transition }, ref) {
    return (
      <motion.span
        ref={ref}
        className="panel-screen-action-slot"
        layout
        initial={{ opacity: 0, scale: 0.72 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.45 }}
        style={{ originX: 0.5, originY: 0.5 }}
        transition={transition}
      >
        {children}
      </motion.span>
    );
  },
);
