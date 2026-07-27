import { Keyboard } from 'lucide-react';
import { PRIMARY_COLOR_PRESETS } from '../../constants/themePresets';
import { useUiStore } from '../../state/useUiStore';
import { Button } from '../components/ui/Button';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ColorPicker } from '../components/ui/color-picker/ColorPicker';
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

      <Switch
        checked={isFpsCounterVisible}
        label="Show FPS"
        onChange={setFpsCounterVisible}
      />

      <div className="settings-color-row">
        <span>Primary color</span>
        <ColorPicker
          aria-label="Primary color"
          value={primaryColor}
          onChange={setPrimaryColor}
        />
      </div>

      <div
        aria-label="Primary color presets"
        className="primary-color-presets"
        role="group"
      >
        {PRIMARY_COLOR_PRESETS.map((preset) => (
          <button
            key={preset.color}
            type="button"
            className="theme-swatch"
            aria-label={`Use ${preset.label} primary color`}
            style={{ backgroundColor: preset.color }}
            title={preset.label}
            onClick={() => setPrimaryColor(preset.color)}
          />
        ))}
      </div>
    </CollapsibleSection>
  );
}
