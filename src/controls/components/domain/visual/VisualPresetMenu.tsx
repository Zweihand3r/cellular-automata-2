import { VISUAL_PRESETS } from '../../../../constants/visualFamilyPresets';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import type { MouseEvent } from 'react';
import { PresetMenu, PresetMenuContent } from '../../ui/PresetMenu';
import { formatVisualStrategy } from './visualRandomizerPresentation';
import { VisualPresetPreview } from './VisualPresetPreview';
import { VisualPresetTooltip } from './VisualPresetTooltip';
import './VisualPresetMenu.css';

const visualPresetItems = {
  presets: VISUAL_PRESETS,
  getItemAriaLabel: (preset: VisualPreset) => (
    `${preset.name}, ${formatVisualStrategy(preset.strategy)}`
  ),
  renderItem: (preset: VisualPreset) => (
    <VisualPresetPreview preset={preset} showBackground={false} />
  ),
  renderTooltip: (preset: VisualPreset) => (
    <VisualPresetTooltip preset={preset} showStrategy />
  ),
};

export function VisualPresetMenu({
  onSelectPreset,
  size,
  variant = 'button',
}: {
  onSelectPreset: (preset: VisualPreset) => void;
  size?: number | string;
  variant?: 'button' | 'toolbar';
}) {
  return (
    <PresetMenu
      ariaLabel="Visual presets"
      {...visualPresetItems}
      popoverClassName="visual-preset-menu"
      size={size}
      variant={variant}
      onSelect={onSelectPreset}
    />
  );
}

export function VisualPresetMenuContent({
  onSelectPreset,
}: {
  onSelectPreset: (preset: VisualPreset, event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <PresetMenuContent
      {...visualPresetItems}
      menuItems
      onSelect={onSelectPreset}
    />
  );
}
