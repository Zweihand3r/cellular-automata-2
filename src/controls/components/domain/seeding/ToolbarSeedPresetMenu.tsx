import type { ReactNode } from 'react';
import { PresetMenu } from '../../ui/PresetMenu';

type ToolbarSeedPreset = {
  id: string;
  name: string;
};

export function ToolbarSeedPresetMenu<
  TPreset extends ToolbarSeedPreset,
>({
  areaControls,
  ariaLabel,
  onSelect,
  presets,
}: {
  areaControls: ReactNode;
  ariaLabel: string;
  onSelect: (preset: TPreset) => void;
  presets: readonly TPreset[];
}) {
  return (
    <PresetMenu
      ariaLabel={ariaLabel}
      leadingContent={areaControls}
      presets={presets}
      variant="toolbar"
      onSelect={onSelect}
    />
  );
}
