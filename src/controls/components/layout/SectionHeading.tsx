import { ChevronDown, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  forwardRef,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  FloatingTooltip,
  type TooltipInputHint,
} from '../ui/FloatingTooltip';
import { ToolbarButton } from '../ui/ToolbarButton';
import { ToolbarToggle } from '../ui/ToolbarToggle';
import './SectionHeading.css';

const AnimatedChevron = motion.create(ChevronDown);
const ACTION_BUTTON_SIZE = 26;
const ACTION_ICON_SIZE = 14;

type SectionHeadingBaseAction = {
  icon: LucideIcon;
  label: string;
  className?: string;
  disabled?: boolean;
  id?: string;
  inputHints?: readonly TooltipInputHint[];
  title?: string;
};

type SectionHeadingClickAction = SectionHeadingBaseAction & {
  onClick: () => void;
  onContextMenu?: () => void;
  pressed?: never;
  pressedIcon?: never;
  pressedLabel?: never;
};

type SectionHeadingToggleAction = SectionHeadingBaseAction & {
  onToggle: () => void;
  pressed: boolean;
  pressedLabel: string;
  pressedIcon?: LucideIcon;
  onClick?: never;
};

export type SectionHeadingAction =
  | SectionHeadingClickAction
  | SectionHeadingToggleAction;

export type SectionHeadingCustomControl = {
  content: ReactNode;
  id: string;
};

export type SectionHeadingControl =
  | SectionHeadingAction
  | SectionHeadingCustomControl;

export type SectionHeadingContextAction = {
  label: string;
  onClick: () => void;
};

export type SectionHeadingTitleAction = {
  icon: LucideIcon;
  iconSize?: number;
  label: string;
  onClick: () => void;
};

export type SectionHeadingTitleControl =
  | {
      type: 'collapse';
      controlsId: string;
      contextAction?: SectionHeadingContextAction;
      isCollapsed: boolean;
      onToggle: () => void;
    }
  | ({
      type: 'action';
    } & SectionHeadingTitleAction);

export type SectionHeadingProps = {
  title: string;
  titleControl: SectionHeadingTitleControl;
  controls?: readonly SectionHeadingControl[];
  titleAccessory?: ReactNode;
};

export function SectionHeading({
  controls = [],
  title,
  titleAccessory,
  titleControl,
}: SectionHeadingProps) {
  const prefersReducedMotion = useReducedMotion();
  const actionTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: 'easeOut' as const };

  return (
    <h2 className="section-heading">
      <span
        className={[
          'section-heading-title-group',
          titleAccessory ? 'has-accessory' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <SectionHeadingTitle
          prefersReducedMotion={prefersReducedMotion}
          title={title}
          titleControl={titleControl}
        />
        {titleAccessory && (
          <span className="section-heading-title-accessory">
            {titleAccessory}
          </span>
        )}
      </span>
      <SectionHeadingControls
        controls={controls}
        transition={actionTransition}
      />
    </h2>
  );
}

type SectionHeadingTitleProps = {
  prefersReducedMotion: boolean | null;
  title: string;
  titleControl: SectionHeadingTitleControl;
};

function SectionHeadingTitle({
  prefersReducedMotion,
  title,
  titleControl,
}: SectionHeadingTitleProps) {
  const titleRef = useRef<HTMLButtonElement>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const isCollapseControl = titleControl.type === 'collapse';
  const isCollapsed = isCollapseControl && titleControl.isCollapsed;
  const TitleActionIcon =
    titleControl.type === 'action' ? titleControl.icon : null;
  const label = isCollapseControl
    ? `${isCollapsed ? 'Expand' : 'Collapse'} ${title}`
    : titleControl.label;
  const inputHints = createTitleInputHints(titleControl);
  const classes = [
    'section-heading-title',
    !isCollapseControl ? 'is-action' : '',
    isCollapsed ? 'is-collapsed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const hideTooltip = () => setIsTooltipVisible(false);
  const showTooltip = () => setIsTooltipVisible(true);

  const handleContextMenu = (event: MouseEvent<HTMLButtonElement>) => {
    if (!isCollapseControl || !titleControl.contextAction) {
      return;
    }

    event.preventDefault();
    titleControl.contextAction.onClick();
  };

  return (
    <>
      <button
        ref={titleRef}
        type="button"
        className={classes}
        aria-controls={isCollapseControl ? titleControl.controlsId : undefined}
        aria-expanded={isCollapseControl ? !isCollapsed : undefined}
        aria-label={label}
        onBlur={hideTooltip}
        onClick={
          isCollapseControl ? titleControl.onToggle : titleControl.onClick
        }
        onContextMenu={
          isCollapseControl && titleControl.contextAction
            ? handleContextMenu
            : undefined
        }
        onFocus={showTooltip}
        onPointerEnter={showTooltip}
        onPointerLeave={hideTooltip}
      >
        {isCollapseControl ? (
          <AnimatedChevron
            className="section-heading-title-icon"
            aria-hidden="true"
            animate={{ rotate: isCollapsed ? -90 : 0 }}
            initial={false}
            size={18}
            strokeWidth={4}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.16, ease: 'easeOut' }
            }
          />
        ) : (
          TitleActionIcon && (
            <i
              aria-hidden="true"
              className="section-heading-title-icon-slot"
            >
              <TitleActionIcon
                className="section-heading-title-action-icon"
                size={titleControl.iconSize ?? 18}
                style={titleControl.iconSize === undefined
                  ? undefined
                  : {
                      height: titleControl.iconSize,
                      width: titleControl.iconSize,
                    }}
                strokeWidth={2.4}
              />
            </i>
          )
        )}
        <span>{title}</span>
      </button>
      <FloatingTooltip
        anchorRef={titleRef}
        delay={1000}
        inputHints={inputHints}
        label={label}
        visible={isTooltipVisible}
      />
    </>
  );
}

function createTitleInputHints(
  titleControl: SectionHeadingTitleControl,
): TooltipInputHint[] | undefined {
  if (titleControl.type !== 'collapse' || !titleControl.contextAction) {
    return undefined;
  }

  return [
    {
      input: 'lmb',
      label: titleControl.isCollapsed ? 'Expand section' : 'Collapse section',
    },
    {
      input: 'rmb',
      label: titleControl.contextAction.label,
    },
  ];
}

type SectionHeadingControlsProps = {
  controls: readonly SectionHeadingControl[];
  transition: { duration: number; ease?: 'easeOut' };
};

function SectionHeadingControls({
  controls,
  transition,
}: SectionHeadingControlsProps) {
  return (
    <span className="section-heading-controls">
      <AnimatePresence initial={false} mode="sync">
        {controls.map((control) => (
          <SectionHeadingControlSlot
            key={getControlKey(control)}
            transition={transition}
          >
            {isCustomControl(control)
              ? control.content
              : (
                  <SectionHeadingActionControl
                    action={control}
                    iconSize={ACTION_ICON_SIZE}
                    size={ACTION_BUTTON_SIZE}
                  />
                )}
          </SectionHeadingControlSlot>
        ))}
      </AnimatePresence>
    </span>
  );
}

type SectionHeadingControlSlotProps = {
  children: ReactNode;
  transition: { duration: number; ease?: 'easeOut' };
};

const SectionHeadingControlSlot = forwardRef<
  HTMLSpanElement,
  SectionHeadingControlSlotProps
>(function SectionHeadingControlSlot({ children, transition }, ref) {
  return (
    <motion.span
      ref={ref}
      className="section-heading-control-slot"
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
});

type SectionHeadingActionControlProps = {
  action: SectionHeadingAction;
  iconSize: number;
  size: number;
};

function SectionHeadingActionControl({
  action,
  iconSize,
  size,
}: SectionHeadingActionControlProps) {
  const Icon = action.icon;

  if (isToggleAction(action)) {
    const PressedIcon = action.pressedIcon ?? action.icon;

    return (
      <ToolbarToggle
        className={action.className}
        disabled={action.disabled}
        label={action.label}
        pressed={action.pressed}
        pressedChildren={<PressedIcon size={iconSize} strokeWidth={2.4} />}
        pressedLabel={action.pressedLabel}
        size={size}
        inputHints={action.inputHints}
        onToggle={action.onToggle}
      >
        <Icon size={iconSize} strokeWidth={2.4} />
      </ToolbarToggle>
    );
  }

  return (
    <ToolbarButton
      className={action.className}
      disabled={action.disabled}
      label={action.label}
      size={size}
      title={action.title}
      onClick={action.onClick}
      onContextMenu={action.onContextMenu}
      inputHints={action.inputHints}
    >
      <Icon size={iconSize} strokeWidth={2.4} />
    </ToolbarButton>
  );
}

function isToggleAction(
  action: SectionHeadingAction,
): action is SectionHeadingToggleAction {
  return typeof action.pressed === 'boolean';
}

function isCustomControl(
  control: SectionHeadingControl,
): control is SectionHeadingCustomControl {
  return 'content' in control;
}

function getControlKey(control: SectionHeadingControl) {
  return isCustomControl(control)
    ? control.id
    : control.id ?? control.label;
}
