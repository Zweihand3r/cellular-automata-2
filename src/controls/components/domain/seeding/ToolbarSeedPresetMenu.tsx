import type { ReactNode } from 'react';
import { ToolbarPresetMenu } from '../../ui/PresetMenu';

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
    <ToolbarPresetMenu
      ariaLabel={ariaLabel}
      leadingContent={areaControls}
      presets={presets}
      onSelect={onSelect}
    />
  );
}
