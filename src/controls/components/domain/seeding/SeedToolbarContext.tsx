import {
  ArrowLeft,
  Grid2x2Check,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
  SEED_AGE_STAMP_OPTIONS,
  type SeedAgeStampMode,
} from '../../../../constants/seedOptions';
import type {
  SeedToolbarPage,
  SeedToolbarSubpage,
} from '../../../toolbarContext';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarOptionPanelButton } from '../../ui/ToolbarOptionPanelButton';
import {
  ToolbarOptionPanel,
  type ToolbarOptionPanelItem,
} from '../../ui/ToolbarOptionPanel';
import './SeedToolbarContext.css';

type SeedModeOption<TMode extends string> = {
  label: string;
  triggerLabel?: string;
  value: TMode;
};

type SeedPresetOption = {
  id: string;
  name: string;
};

export function SeedToolbarContext<
  TMode extends string,
  TPreset extends SeedPresetOption,
>({
  ageStampDisabled = false,
  areaControls,
  autoFocus = false,
  modeOptions,
  page,
  presets,
  selectedAgeStamp,
  selectedMode,
  onAgeStampChange,
  onApply,
  onModeChange,
  onOpenPage,
  onPresetSelect,
  onRequestClose,
  onReturnToControls,
}: {
  ageStampDisabled?: boolean;
  areaControls?: ReactNode;
  autoFocus?: boolean;
  modeOptions: readonly SeedModeOption<TMode>[];
  page: SeedToolbarPage;
  presets: readonly TPreset[];
  selectedAgeStamp: SeedAgeStampMode;
  selectedMode: TMode;
  onAgeStampChange: (mode: SeedAgeStampMode) => void;
  onApply: () => void;
  onModeChange: (mode: TMode) => void;
  onOpenPage: (page: SeedToolbarSubpage, autoFocus: boolean) => void;
  onPresetSelect: (preset: TPreset) => void;
  onRequestClose: (restoreFocus?: boolean) => void;
  onReturnToControls: (restoreFocus?: boolean) => void;
}) {
  const selectedModeOption = modeOptions.find(
    (option) => option.value === selectedMode,
  );
  const selectedModeLabel = selectedModeOption?.label ?? selectedMode;
  const selectedModeTriggerLabel = selectedModeOption?.triggerLabel
    ?? selectedModeLabel;
  const selectedAgeStampLabel = SEED_AGE_STAMP_OPTIONS.find(
    (option) => option.value === selectedAgeStamp,
  )?.label ?? selectedAgeStamp;
  const modeItems: readonly ToolbarOptionPanelItem<TMode>[] =
    modeOptions.map((option) => ({
      ariaLabel: option.label,
      content: option.label,
      id: option.value,
      selected: option.value === selectedMode,
      value: option.value,
    }));
  const presetItems: readonly ToolbarOptionPanelItem<TPreset>[] =
    presets.map((preset) => ({
      ariaLabel: preset.name,
      content: preset.name,
      id: preset.id,
      value: preset,
    }));
  const ageStampItems: readonly ToolbarOptionPanelItem<SeedAgeStampMode>[] =
    SEED_AGE_STAMP_OPTIONS.map((option) => ({
      ariaLabel: option.label,
      content: option.label,
      id: option.value,
      selected: option.value === selectedAgeStamp,
      value: option.value,
    }));
  const returnAfterSelection = (
    restoreFocus: boolean,
    action: () => void,
  ) => {
    action();
    onReturnToControls(restoreFocus);
  };

  return (
    <div
      className={`seed-toolbar-context is-${page}`}
    >
      {page === 'mode' ? (
        <ToolbarOptionPanel
          ariaLabel="Seed mode"
          autoFocus={autoFocus}
          items={modeItems}
          title="Seed mode"
          onBack={onReturnToControls}
          onSelect={(item, event) => returnAfterSelection(
            event.detail === 0,
            () => onModeChange(item.value),
          )}
        />
      ) : page === 'presets' ? (
        <ToolbarOptionPanel
          ariaLabel={`${selectedModeLabel} seed presets`}
          autoFocus={autoFocus}
          headerActions={areaControls}
          items={presetItems}
          title="Presets"
          onBack={onReturnToControls}
          onSelect={(item, event) => returnAfterSelection(
            event.detail === 0,
            () => onPresetSelect(item.value),
          )}
        />
      ) : page === 'age-stamp' ? (
        <ToolbarOptionPanel
          ariaLabel="Seed age stamp"
          autoFocus={autoFocus}
          items={ageStampItems}
          title="Age stamp"
          onBack={onReturnToControls}
          onSelect={(item, event) => returnAfterSelection(
            event.detail === 0,
            () => onAgeStampChange(item.value),
          )}
        />
      ) : (
        <div
          aria-label="Seed controls"
          className="seed-toolbar-controls"
          role="group"
        >
          <ToolbarOptionPanelButton
            className="seed-toolbar-mode-trigger"
            label={`Seed mode: ${selectedModeLabel}`}
            text={selectedModeTriggerLabel}
            onClick={(event) => onOpenPage('mode', event.detail === 0)}
          />

          <ToolbarOptionPanelButton
            className="seed-toolbar-presets-trigger"
            disabled={presets.length === 0}
            label={presets.length === 0
              ? `No ${selectedModeLabel} seed presets`
              : `${selectedModeLabel} seed presets`}
            text="Presets"
            onClick={(event) => onOpenPage('presets', event.detail === 0)}
          />

          <ToolbarOptionPanelButton
            className="seed-toolbar-age-trigger"
            disabled={ageStampDisabled}
            label={ageStampDisabled
              ? 'Seed age stamp is unavailable for image seeds'
              : `Seed age stamp: ${selectedAgeStampLabel}`}
            text={selectedAgeStampLabel}
            onClick={(event) => onOpenPage('age-stamp', event.detail === 0)}
          />

          <ToolbarButton
            className="seed-toolbar-icon-action"
            label="Apply current seed"
            onClick={onApply}
          >
            <Grid2x2Check aria-hidden="true" strokeWidth={2.25} />
          </ToolbarButton>

          <ToolbarButton
            className="seed-toolbar-icon-action"
            label="Return to main toolbar"
            onClick={(event) => onRequestClose(event.detail === 0)}
          >
            <ArrowLeft aria-hidden="true" strokeWidth={2.25} />
          </ToolbarButton>
        </div>
      )}
    </div>
  );
}
