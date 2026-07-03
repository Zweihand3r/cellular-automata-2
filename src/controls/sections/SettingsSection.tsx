import { Keyboard, Settings } from 'lucide-react';
import { PRIMARY_COLOR_PRESETS } from '../../constants/themePresets';
import { useUiStore } from '../../state/useUiStore';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';
import './SettingsSection.css';

export type SettingsSectionProps = {
  onControlsOpen: () => void;
};

export function SettingsSection({ onControlsOpen }: SettingsSectionProps) {
  const isFpsCounterVisible = useUiStore((state) => state.isFpsCounterVisible);
  const primaryColor = useUiStore((state) => state.primaryColor);
  const setFpsCounterVisible = useUiStore((state) => state.setFpsCounterVisible);
  const setPrimaryColor = useUiStore((state) => state.setPrimaryColor);

  return (
    <CollapsibleSection
      buttons={[
        {
          icon: Keyboard,
          label: 'Open shortcuts',
          onClick: onControlsOpen,
        },
      ]}
      className="settings-section"
      icon={Settings}
      sectionId="settings"
      title="Settings"
    >
      <Button
        className="settings-controls-button"
        fullWidth
        icon={<Keyboard size={16} strokeWidth={2.25} />}
        onClick={onControlsOpen}
      >
        View Shortcuts
      </Button>

      <Checkbox
        checked={isFpsCounterVisible}
        label="Show FPS"
        onChange={setFpsCounterVisible}
      />

      <label className="settings-color-row">
        <span>Primary color</span>
        <input
          type="color"
          value={primaryColor}
          onChange={(event) => setPrimaryColor(event.currentTarget.value)}
        />
      </label>

      <div className="primary-color-presets" aria-label="Primary color presets">
        {PRIMARY_COLOR_PRESETS.map((preset) => {
          const isActive = primaryColor.toLowerCase() === preset.color.toLowerCase();

          return (
            <button
              key={preset.color}
              type="button"
              className={`theme-swatch ${isActive ? 'is-active' : ''}`}
              aria-label={`Use ${preset.label} primary color`}
              aria-pressed={isActive}
              style={{ backgroundColor: preset.color }}
              title={preset.label}
              onClick={() => setPrimaryColor(preset.color)}
            />
          );
        })}
      </div>
    </CollapsibleSection>
  );
}
