import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ControlPopover } from './control-popover/ControlPopover';
import { ToolbarPopoverButton } from './ToolbarPopoverButton';
import './ToolbarSliderPopover.css';

export type ToolbarSliderPopoverProps = {
  ariaValueText?: string;
  disabled?: boolean;
  icon: LucideIcon;
  label: string;
  max: number;
  min: number;
  output: ReactNode;
  popoverLabel: string;
  size?: number | string;
  step?: number;
  value: number;
  onCancel?: () => void;
  onChange: (value: number) => void;
  onCommit?: (value: number) => void;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
};

export function ToolbarSliderPopover({
  ariaValueText,
  disabled = false,
  icon,
  label,
  max,
  min,
  onCancel,
  onChange,
  onCommit,
  onInteractionEnd,
  onInteractionStart,
  output,
  popoverLabel,
  size,
  step = 1,
  value,
}: ToolbarSliderPopoverProps) {
  return (
    <ToolbarPopoverButton
      disabled={disabled}
      icon={icon}
      label={label}
      popoverClassName="toolbar-slider-popover"
      popoverLabel={popoverLabel}
      size={size}
    >
      <ControlPopover
        groups={[
          {
            id: 'slider',
            items: [
              {
                ariaValueText: ariaValueText
                  ? () => ariaValueText
                  : undefined,
                disabled,
                id: 'slider',
                label: popoverLabel,
                max,
                min,
                output: () => output,
                step,
                type: 'slider',
                value,
                onCancel,
                onChange,
                onCommit,
                onInteractionEnd,
                onInteractionStart,
              },
            ],
          },
        ]}
      />
    </ToolbarPopoverButton>
  );
}
