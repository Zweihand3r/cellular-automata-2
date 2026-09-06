import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  PopoverTrigger,
  type PopoverTriggerContentRenderProps,
} from './PopoverTrigger';
import { ToolbarButton } from './ToolbarButton';
import type { TooltipInputHint } from './FloatingTooltip';

export type ToolbarPopoverButtonRenderProps = PopoverTriggerContentRenderProps;

type ToolbarPopoverButtonBaseProps = {
  children: ReactNode | ((props: ToolbarPopoverButtonRenderProps) => ReactNode);
  className?: string;
  disabled?: boolean;
  label: string;
  inputHints?: readonly TooltipInputHint[];
  popoverClassName?: string;
  popoverLabel?: string;
  popoverRole?: 'dialog' | 'menu';
  size?: number | string;
};

type ToolbarPopoverButtonTrigger =
  | { icon: LucideIcon; triggerContent?: never }
  | { icon?: never; triggerContent: ReactNode };

type ClickPopoverInteraction = {
  popoverTrigger?: 'click';
  onPrimaryAction?: never;
};

type ContextMenuPopoverInteraction = {
  popoverTrigger: 'context-menu';
  onPrimaryAction: () => void;
};

export type ToolbarPopoverButtonProps = ToolbarPopoverButtonBaseProps
  & ToolbarPopoverButtonTrigger
  & (ClickPopoverInteraction | ContextMenuPopoverInteraction);

export function ToolbarPopoverButton({
  children,
  className,
  disabled = false,
  icon: Icon,
  inputHints,
  label,
  onPrimaryAction,
  popoverClassName,
  popoverLabel = label,
  popoverRole,
  popoverTrigger = 'click',
  size,
  triggerContent,
}: ToolbarPopoverButtonProps) {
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
        <ToolbarButton
          ref={triggerRef}
          ariaControls={ariaControls}
          ariaExpanded={ariaExpanded}
          ariaHasPopup={ariaHasPopup}
          className={className}
          disabled={triggerDisabled}
          inputHints={inputHints}
          label={label}
          size={size}
          onClick={onClick}
          onContextMenu={onContextMenu}
        >
          {triggerContent ?? (
            Icon && <Icon aria-hidden="true" size={14} strokeWidth={2.4} />
          )}
        </ToolbarButton>
      )}
      onPrimaryAction={onPrimaryAction}
    >
      {children}
    </PopoverTrigger>
  );
}
