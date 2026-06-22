import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Lock,
  Shuffle,
  Unlock,
  type LucideIcon,
} from 'lucide-react';
import { IconButton } from './IconButton';
import { ToggleIconButton } from './ToggleIconButton';

type SectionHeadingBaseButton = {
  icon: LucideIcon;
  label: string;
  className?: string;
  disabled?: boolean;
};

type SectionHeadingClickButton = SectionHeadingBaseButton & {
  onClick: () => void;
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
  onToggleCollapse,
  randomize,
  lock,
}: SectionHeadingProps) {
  const LockIcon = lock?.isLocked ? Lock : Unlock;
  const CollapseIcon = isCollapsed ? ChevronRight : ChevronDown;
  const actionButtonSize = isCollapsed ? 34 : 26;
  const actionIconSize = isCollapsed ? 18 : 14;
  const lockLabel = lock
    ? `Lock ${lock.label}`
    : '';
  const unlockLabel = lock
    ? `Unlock ${lock.label}`
    : '';

  return (
    <h2 className="section-heading">
      {onToggleCollapse ? (
        <button
          type="button"
          className="section-heading-title"
          aria-controls={collapseControlsId}
          aria-expanded={!isCollapsed}
          onClick={onToggleCollapse}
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
      {(buttons?.length || titleAction || randomize || lock) && (
        <span className="section-heading-actions">
          {buttons?.map((button) => (
            <SectionHeadingButtonControl
              key={button.label}
              button={button}
              iconSize={actionIconSize}
              size={actionButtonSize}
            />
          ))}
          {titleAction && (
            <IconButton
              label={titleAction.label}
              size={actionButtonSize}
              onClick={titleAction.onClick}
            >
              <ExternalLink size={actionIconSize} strokeWidth={2.4} />
            </IconButton>
          )}
          {randomize && (
            <IconButton
              label={randomize.label}
              size={actionButtonSize}
              onClick={randomize.onClick}
            >
              <Shuffle size={actionIconSize} strokeWidth={2.4} />
            </IconButton>
          )}
          {lock && (
            <ToggleIconButton
              label={lockLabel}
              pressed={lock.isLocked}
              pressedLabel={unlockLabel}
              pressedChildren={<Lock size={actionIconSize} strokeWidth={2.4} />}
              size={actionButtonSize}
              onToggle={lock.onToggle}
            >
              <LockIcon size={actionIconSize} strokeWidth={2.4} />
            </ToggleIconButton>
          )}
        </span>
      )}
    </h2>
  );
}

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
      <ToggleIconButton
        className={button.className}
        disabled={button.disabled}
        label={button.label}
        pressed={button.pressed}
        pressedChildren={<PressedIcon size={iconSize} strokeWidth={2.4} />}
        pressedLabel={button.pressedLabel}
        size={size}
        onToggle={button.onToggle}
      >
        <Icon size={iconSize} strokeWidth={2.4} />
      </ToggleIconButton>
    );
  }

  return (
    <IconButton
      className={button.className}
      disabled={button.disabled}
      label={button.label}
      size={size}
      onClick={button.onClick}
    >
      <Icon size={iconSize} strokeWidth={2.4} />
    </IconButton>
  );
}

function isToggleButton(
  button: SectionHeadingButton,
): button is SectionHeadingToggleButton {
  return typeof button.pressed === 'boolean';
}
