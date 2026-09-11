import { VISUAL_PRESETS } from '../../../../constants/visualFamilyPresets';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import { PresetMenu } from '../../ui/PresetMenu';
import { formatVisualStrategy } from './visualRandomizerPresentation';
import { VisualPresetPreview } from './VisualPresetPreview';
import { VisualPresetTooltip } from './VisualPresetTooltip';
import './VisualPresetMenu.css';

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
      getItemAriaLabel={(preset) => (
        `${preset.name}, ${formatVisualStrategy(preset.strategy)}`
      )}
      popoverClassName="visual-preset-menu"
      presets={VISUAL_PRESETS}
      renderItem={(preset) => (
        <VisualPresetPreview preset={preset} showBackground={false} />
      )}
      renderTooltip={(preset) => (
        <VisualPresetTooltip preset={preset} showStrategy />
      )}
      size={size}
      variant={variant}
      onSelect={onSelectPreset}
    />
  );
}
