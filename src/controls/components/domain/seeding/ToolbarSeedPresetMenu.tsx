import { Library } from 'lucide-react';
import type { ReactNode } from 'react';
import { ToolbarPopoverButton } from '../../ui/ToolbarPopoverButton';
import './SeedPresetMenu.css';
import './ToolbarSeedPresetMenu.css';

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
    <ToolbarPopoverButton
      icon={Library}
      label={ariaLabel}
      popoverClassName="seed-preset-menu toolbar-seed-preset-menu"
      popoverLabel={ariaLabel}
    >
      {({ closePopover }) => (
        <>
          <div className="toolbar-seed-preset-area">
            {areaControls}
          </div>
          <div className="toolbar-seed-preset-list">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="seed-preset-menu-item"
                onClick={(event) => {
                  const restoreFocus = event.detail === 0;

                  onSelect(preset);
                  closePopover({ restoreFocus });
                }}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </>
      )}
    </ToolbarPopoverButton>
  );
}
