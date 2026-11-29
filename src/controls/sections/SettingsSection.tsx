import { Keyboard } from 'lucide-react';
import type { CSSProperties } from 'react';
import { PRIMARY_COLOR_PRESETS } from '../../constants/themePresets';
import { useUiStore } from '../../state/useUiStore';
import { NavigationButton } from '../components/ui/NavigationButton';
import { Switch } from '../components/ui/Switch';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import './SettingsSection.css';

export type SettingsSectionProps = {
  onControlsOpen: () => void;
};

export function SettingsSection({ onControlsOpen }: SettingsSectionProps) {
  const isB0SafetyPauseEnabled = useUiStore(
    (state) => state.isB0SafetyPauseEnabled,
  );
  const isFpsCounterVisible = useUiStore((state) => state.isFpsCounterVisible);
  const primaryColor = useUiStore((state) => state.primaryColor);
  const setB0SafetyPauseEnabled = useUiStore(
    (state) => state.setB0SafetyPauseEnabled,
  );
  const setFpsCounterVisible = useUiStore((state) => state.setFpsCounterVisible);
  const setPrimaryColor = useUiStore((state) => state.setPrimaryColor);

  return (
    <CollapsibleSection
      controls={[
        {
          icon: Keyboard,
          label: 'Open shortcuts',
          visibility: 'collapsed',
          onClick: onControlsOpen,
        },
      ]}
      className="settings-section"
      sectionId="settings"
      title="Settings"
    >
      <Switch
        checked={isFpsCounterVisible}
        label="Show FPS"
        onChange={setFpsCounterVisible}
      />

      <div
        className="settings-safety-control"
        data-b0-warning-settings
      >
        <Switch
          checked={isB0SafetyPauseEnabled}
          label="B0 safety pause"
          onChange={setB0SafetyPauseEnabled}
        />
        <p className="settings-safety-description">
          Pause playback and show a notification when entering a B0 rule.
        </p>
      </div>

      <div className="settings-accent-row">
        <span>Accent</span>
        <div
          aria-label="Accent color"
          className="accent-color-presets"
          role="group"
        >
          {PRIMARY_COLOR_PRESETS.map((preset) => {
            const isSelected = preset.color === primaryColor;

            return (
              <button
                key={preset.color}
                type="button"
                aria-label={`Use ${preset.label} accent`}
                aria-pressed={isSelected}
                className={`theme-swatch${isSelected ? ' is-selected' : ''}`}
                style={{
                  '--theme-swatch-color': preset.color,
                } as CSSProperties}
                title={preset.label}
                onClick={() => setPrimaryColor(preset.color)}
              />
            );
          })}
        </div>
      </div>

      <NavigationButton
        className="settings-controls-button"
        fullWidth
        icon={<Keyboard size={16} strokeWidth={2.25} />}
        onClick={onControlsOpen}
      >
        View shortcuts
      </NavigationButton>
    </CollapsibleSection>
  );
}
