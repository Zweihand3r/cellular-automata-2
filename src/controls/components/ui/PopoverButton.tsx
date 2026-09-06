import type { ReactNode } from 'react';
import {
  Button,
  type ButtonVariant,
} from './Button';
import type { TooltipInputHint } from './FloatingTooltip';
import {
  PopoverTrigger,
  type PopoverTriggerContentRenderProps,
} from './PopoverTrigger';

export type PopoverButtonRenderProps = PopoverTriggerContentRenderProps;

type PopoverButtonBaseProps = {
  children: ReactNode | ((props: PopoverButtonRenderProps) => ReactNode);
  label: string;
  className?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  inputHints?: readonly TooltipInputHint[];
  popoverClassName?: string;
  popoverLabel?: string;
  popoverRole?: 'dialog' | 'menu';
  triggerContent?: ReactNode;
  variant?: ButtonVariant;
};

type ClickPopoverInteraction = {
  popoverTrigger?: 'click';
  onPrimaryAction?: never;
};

type ContextMenuPopoverInteraction = {
  popoverTrigger: 'context-menu';
  onPrimaryAction: () => void;
};

export type PopoverButtonProps = PopoverButtonBaseProps
  & (ClickPopoverInteraction | ContextMenuPopoverInteraction);

export function PopoverButton({
  children,
  className,
  disabled = false,
  fullWidth = false,
  icon,
  inputHints,
  label,
  onPrimaryAction,
  popoverClassName,
  popoverLabel = label,
  popoverRole,
  popoverTrigger = 'click',
  triggerContent,
  variant = 'secondary',
}: PopoverButtonProps) {
  return (
    <PopoverTrigger
      disabled={disabled}
      popoverClassName={popoverClassName}
      popoverLabel={popoverLabel}
      popoverRole={popoverRole}
      popoverTrigger={popoverTrigger}
      renderTrigger={({
        ariaControls,
        ariaExpanded,
        ariaHasPopup,
        disabled: triggerDisabled,
        onClick,
        onContextMenu,
        triggerRef,
      }) => (
        <Button
          ref={triggerRef}
          aria-controls={ariaControls}
          aria-expanded={ariaExpanded}
          aria-haspopup={ariaHasPopup}
          aria-label={label}
          className={className}
          disabled={triggerDisabled}
          fullWidth={fullWidth}
          icon={icon}
          inputHints={inputHints}
          title={label}
          variant={variant}
          onClick={onClick}
          onContextMenu={onContextMenu}
        >
          {triggerContent}
        </Button>
      )}
      onPrimaryAction={onPrimaryAction}
    >
      {children}
    </PopoverTrigger>
  );
}
