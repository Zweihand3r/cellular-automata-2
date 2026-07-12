import {
  ChevronDown,
  ChevronRight,
  Lock,
  Shuffle,
  Unlock,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { forwardRef, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { FloatingTooltip, type TooltipAction } from './FloatingTooltip';
import { ToolbarButton } from './ToolbarButton';
import { ToolbarToggle } from './ToolbarToggle';

type SectionHeadingBaseButton = {
  icon: LucideIcon;
  label: string;
  className?: string;
  disabled?: boolean;
  hidden?: boolean;
  id?: string;
  title?: string;
  tooltipActions?: TooltipAction[];
};

type SectionHeadingClickButton = SectionHeadingBaseButton & {
  onClick: () => void;
  onContextMenu?: () => void;
  pressed?: never;
  pressedIcon?: never;
  pressedLabel?: never;
};

type SectionHeadingToggleButton = SectionHeadingBaseButton & {
  onToggle: () => void;
  pressed: boolean;
  pressedLabel: string;
  pressedIcon?: LucideIcon;
  onClick?: never;
};

export type SectionHeadingButton =
  | SectionHeadingClickButton
  | SectionHeadingToggleButton;

export type SectionHeadingProps = {
  icon: LucideIcon;
  children: string;
  buttons?: SectionHeadingButton[];
  collapseControlsId?: string;
  isCollapsed?: boolean;
  titleAction?: {
    label: string;
    onClick: () => void;
  };
  titleContextAction?: {
    label: string;
    onClick: () => void;
  };
  onToggleCollapse?: () => void;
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
  buttons,
  collapseControlsId,
  isCollapsed = false,
  titleAction,
  titleContextAction,
  onToggleCollapse,
  randomize,
  lock,
}: SectionHeadingProps) {
  const titleRef = useRef<HTMLButtonElement>(null);
  const [isTitleTooltipVisible, setIsTitleTooltipVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const LockIcon = lock?.isLocked ? Lock : Unlock;
  const CollapseIcon = isCollapsed ? ChevronRight : ChevronDown;
  const actionButtonSize = isCollapsed ? 34 : 26;
  const actionIconSize = isCollapsed ? 18 : 14;
  const hasVisibleButton = buttons?.some((button) => !button.hidden) ?? false;
  const hasActions = hasVisibleButton || randomize || lock;
  const actionTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: 'easeOut' as const };
  const lockLabel = lock
    ? `Lock ${lock.label}`
    : '';
  const unlockLabel = lock
    ? `Unlock ${lock.label}`
    : '';
  const handleTitleClick = titleAction?.onClick ?? onToggleCollapse;
  const titleLabel = titleAction?.label ?? `${isCollapsed ? 'Expand' : 'Collapse'} ${children}`;
  const titleTooltipActions: TooltipAction[] | undefined = titleContextAction
    ? [
      {
        input: 'lmb',
        label: isCollapsed ? 'Expand section' : 'Collapse section',
      },
      {
        input: 'rmb',
        label: titleContextAction.label,
      },
    ]
    : undefined;

  const hideTitleTooltip = () => setIsTitleTooltipVisible(false);
  const showTitleTooltip = () => setIsTitleTooltipVisible(true);

  const handleTitleContextMenu = (event: MouseEvent<HTMLButtonElement>) => {
    if (!titleContextAction) {
      return;
    }

    event.preventDefault();
    titleContextAction.onClick();
  };

  return (
    <h2 className="section-heading">
      {handleTitleClick ? (
        <>
          <button
            ref={titleRef}
            type="button"
            className="section-heading-title"
            aria-controls={titleAction ? undefined : collapseControlsId}
            aria-expanded={titleAction ? undefined : !isCollapsed}
            aria-label={titleLabel}
            title={titleTooltipActions ? undefined : titleLabel}
            onBlur={hideTitleTooltip}
            onClick={handleTitleClick}
            onContextMenu={handleTitleContextMenu}
            onFocus={showTitleTooltip}
            onPointerEnter={showTitleTooltip}
            onPointerLeave={hideTitleTooltip}
          >
            <CollapseIcon
              className="section-heading-chevron"
              aria-hidden="true"
              size={18}
              strokeWidth={2.4}
            />
            <Icon
              className="section-heading-icon"
              aria-hidden="true"
              size={14}
              strokeWidth={2.25}
            />
            <span>{children}</span>
          </button>
          <FloatingTooltip
            anchorRef={titleRef}
            label={titleLabel}
            tooltipActions={titleTooltipActions}
            visible={isTitleTooltipVisible}
          />
        </>
      ) : (
        <span className="section-heading-title">
          <Icon
            className="section-heading-icon"
            aria-hidden="true"
            size={14}
            strokeWidth={2.25}
          />
          <span>{children}</span>
        </span>
      )}
      {hasActions && (
        <motion.span className="section-heading-actions" layout transition={actionTransition}>
          <AnimatePresence initial={false} mode="popLayout">
            {buttons?.map((button) => {
              const isConditional = Object.prototype.hasOwnProperty.call(button, 'hidden');

              if (button.hidden) {
                return null;
              }

              return (
                <SectionHeadingActionSlot
                  key={button.id ?? button.label}
                  animateInitial={isConditional}
                  transition={actionTransition}
                >
                  <SectionHeadingButtonControl
                    button={button}
                    iconSize={actionIconSize}
                    size={actionButtonSize}
                  />
                </SectionHeadingActionSlot>
              );
            })}
          </AnimatePresence>
          {randomize && (
            <SectionHeadingActionSlot
              animateInitial={false}
              transition={actionTransition}
            >
              <ToolbarButton
                label={randomize.label}
                size={actionButtonSize}
                onClick={randomize.onClick}
              >
                <Shuffle size={actionIconSize} strokeWidth={2.4} />
              </ToolbarButton>
            </SectionHeadingActionSlot>
          )}
          {lock && (
            <SectionHeadingActionSlot
              animateInitial={false}
              transition={actionTransition}
            >
              <ToolbarToggle
                label={lockLabel}
                pressed={lock.isLocked}
                pressedLabel={unlockLabel}
                pressedChildren={<Lock size={actionIconSize} strokeWidth={2.4} />}
                size={actionButtonSize}
                onToggle={lock.onToggle}
              >
                <LockIcon size={actionIconSize} strokeWidth={2.4} />
              </ToolbarToggle>
            </SectionHeadingActionSlot>
          )}
        </motion.span>
      )}
    </h2>
  );
}

type SectionHeadingActionSlotProps = {
  animateInitial?: boolean;
  children: ReactNode;
  transition: { duration: number; ease?: 'easeOut' };
};

const SectionHeadingActionSlot = forwardRef<HTMLSpanElement, SectionHeadingActionSlotProps>(
  function SectionHeadingActionSlot({
    animateInitial = true,
    children,
    transition,
  }, ref) {
    return (
    <motion.span
      ref={ref}
      className="section-heading-action-slot"
      layout
      initial={animateInitial ? { opacity: 0, scale: 0.72 } : false}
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

type SectionHeadingButtonControlProps = {
  button: SectionHeadingButton;
  iconSize: number;
  size: number;
};

function SectionHeadingButtonControl({
  button,
  iconSize,
  size,
}: SectionHeadingButtonControlProps) {
  const Icon = button.icon;

  if (isToggleButton(button)) {
    const PressedIcon = button.pressedIcon ?? button.icon;

    return (
      <ToolbarToggle
        className={button.className}
        disabled={button.disabled}
        label={button.label}
        pressed={button.pressed}
        pressedChildren={<PressedIcon size={iconSize} strokeWidth={2.4} />}
        pressedLabel={button.pressedLabel}
        size={size}
        tooltipActions={button.tooltipActions}
        onToggle={button.onToggle}
      >
        <Icon size={iconSize} strokeWidth={2.4} />
      </ToolbarToggle>
    );
  }

  return (
    <ToolbarButton
      className={button.className}
      disabled={button.disabled}
      label={button.label}
      size={size}
      title={button.title}
      onClick={button.onClick}
      onContextMenu={button.onContextMenu}
      tooltipActions={button.tooltipActions}
    >
      <Icon size={iconSize} strokeWidth={2.4} />
    </ToolbarButton>
  );
}

function isToggleButton(
  button: SectionHeadingButton,
): button is SectionHeadingToggleButton {
  return typeof button.pressed === 'boolean';
}
