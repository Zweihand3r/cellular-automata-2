import type { ReactNode } from 'react';

type ControlPopoverItemBase = {
  disabled?: boolean;
  id: string;
};

type ControlledSliderValue = {
  readValue?: never;
  value: number;
};

type StateBackedSliderValue = {
  readValue: () => number;
  value?: never;
};

export type ControlPopoverSliderItem = ControlPopoverItemBase & {
  ariaValueText?: (value: number) => string;
  label: string;
  max: number;
  min: number;
  output: (value: number) => ReactNode;
  step?: number;
  type: 'slider';
  onCancel?: () => void;
  onChange: (value: number) => void;
  onCommit?: (value: number) => void;
  onInteractionEnd?: () => void;
  onInteractionStart?: () => void;
} & (ControlledSliderValue | StateBackedSliderValue);

export type ControlPopoverButtonItem = ControlPopoverItemBase & {
  appearance?: 'default' | 'navigation';
  closeOnSelect?: boolean;
  description?: ReactNode;
  icon?: ReactNode;
  label: string;
  type: 'button';
  onSelect: () => void;
};

export type ControlPopoverItem =
  | ControlPopoverButtonItem
  | ControlPopoverSliderItem;

export type ControlPopoverGroup = {
  id: string;
  items: readonly ControlPopoverItem[];
};
