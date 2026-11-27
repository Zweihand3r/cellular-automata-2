import {
  LISTED_VISUAL_PRESETS,
  type VisualPreset,
} from '../../../../constants/visualFamilyPresets';
import { PreviewCard } from '../../ui/PreviewCard';
import { formatVisualStrategy } from './visualRandomizerPresentation';
import { VisualPresetPreview } from './VisualPresetPreview';
import { VisualPresetTooltip } from './VisualPresetTooltip';
import './VisualPresetList.css';

export function VisualPresetList({
  onSelectPreset,
}: {
  onSelectPreset: (preset: VisualPreset) => void;
}) {
  return (
    <div
      aria-label="Visual presets"
      className="visual-preset-list"
      role="group"
    >
      {LISTED_VISUAL_PRESETS.map((preset) => (
        <VisualPresetListItem
          key={preset.id}
          preset={preset}
          onSelect={() => onSelectPreset(preset)}
        />
      ))}
    </div>
  );
}

function VisualPresetListItem({
  onSelect,
  preset,
}: {
  onSelect: () => void;
  preset: VisualPreset;
}) {
  const strategy = formatVisualStrategy(preset.strategy);

  return (
    <PreviewCard
      ariaLabel={`${preset.name}, ${strategy}`}
      preview={<VisualPresetPreview preset={preset} />}
      summary={strategy}
      title={preset.name}
      tooltip={<VisualPresetTooltip preset={preset} />}
      onSelect={onSelect}
    />
  );
}
