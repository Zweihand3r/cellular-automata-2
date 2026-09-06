import { PresetMenu } from '../../ui/PresetMenu';

type SeedPresetMenuItem = {
  id: string;
  name: string;
};

export function SeedPresetMenu<TPreset extends SeedPresetMenuItem>({
  ariaLabel,
  onSelect,
  presets,
}: {
  ariaLabel: string;
  onSelect: (preset: TPreset) => void;
  presets: readonly TPreset[];
}) {
  return (
    <PresetMenu
      ariaLabel={ariaLabel}
      presets={presets}
      onSelect={onSelect}
    />
  );
}
