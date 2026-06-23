import { Keyboard, SlidersHorizontal } from 'lucide-react';
import { PRIMARY_COLOR_PRESETS } from '../../constants/themePresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Checkbox } from '../components/Checkbox';
import { CollapsibleSection } from '../components/CollapsibleSection';
import './SettingsSection.css';

export type SettingsSectionProps = {
  onControlsOpen: () => void;
};

export function SettingsSection({ onControlsOpen }: SettingsSectionProps) {
  const isFpsCounterVisible = useInstrumentStore((state) => state.isFpsCounterVisible);
  const primaryColor = useInstrumentStore((state) => state.primaryColor);
  const setFpsCounterVisible = useInstrumentStore((state) => state.setFpsCounterVisible);
  const setPrimaryColor = useInstrumentStore((state) => state.setPrimaryColor);

  return (
    <CollapsibleSection
      className="settings-section"
      icon={SlidersHorizontal}
      sectionId="settings"
      title="Settings"
    >
      <button
        type="button"
        className="secondary-action settings-controls-button"
        onClick={onControlsOpen}
      >
        <Keyboard size={16} strokeWidth={2.25} />
        View Shortcuts
      </button>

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
