import { LISTED_VISUAL_PRESETS } from '../../../../constants/visualFamilyPresets';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import { PresetMenu, ToolbarPresetMenu } from '../../ui/PresetMenu';
import { formatVisualStrategy } from './visualRandomizerPresentation';
import { VisualPresetPreview } from './VisualPresetPreview';
import { VisualPresetTooltip } from './VisualPresetTooltip';
import './VisualPresetMenu.css';

const visualPresetItems = {
  ariaLabel: 'Visual presets',
  popoverClassName: 'visual-preset-menu',
  presets: LISTED_VISUAL_PRESETS,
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
}: {
  onSelectPreset: (preset: VisualPreset) => void;
}) {
  return (
    <PresetMenu
      {...visualPresetItems}
      onSelect={onSelectPreset}
    />
  );
}

export function VisualPresetToolbarMenu({
  onSelectPreset,
  size,
}: {
  onSelectPreset: (preset: VisualPreset) => void;
  size?: number | string;
}) {
  return (
    <ToolbarPresetMenu
      {...visualPresetItems}
      size={size}
      onSelect={onSelectPreset}
    />
  );
}
