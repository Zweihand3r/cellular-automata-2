import { ArrowLeft } from 'lucide-react';
import {
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import type { RuleToolbarPage } from '../../../toolbarContext';
import { OverlayScrollbar } from '../../layout/OverlayScrollbar';
import { Button } from '../../ui/Button';
import { ToolbarButton } from '../../ui/ToolbarButton';
import {
  ToolbarOptionPanel,
  type ToolbarOptionPanelItem,
} from '../../ui/ToolbarOptionPanel';
import { RuleToolbarTransitionControls } from './RuleToolbarTransitionControls';
import './RuleToolbarContext.css';

export type RuleToolbarNeighborhoodOption<TNeighborhood extends string> = {
  id: string;
  label: string;
  shortLabel: string;
  value: TNeighborhood;
};

export type RuleToolbarPreset<TPreset> = {
  cautionMessage?: string;
  familyLabel?: string;
  id: string;
  name: string;
  notation: string;
  selected?: boolean;
  value: TPreset;
};

export function RuleToolbarContext<
  TNeighborhood extends string,
  TPreset,
>({
  autoFocus = false,
  birth,
  maxNeighborCount,
  neighborhoodOptions,
  page,
  presets,
  selectedNeighborhoodId,
  stateCount,
  survival,
  onBirthChange,
  onNeighborhoodChange,
  onPresetSelect,
  onRequestClose,
  onStateCountChange,
  onSurvivalChange,
}: {
  autoFocus?: boolean;
  birth: readonly number[];
  maxNeighborCount: number;
  neighborhoodOptions: readonly RuleToolbarNeighborhoodOption<TNeighborhood>[];
  page: RuleToolbarPage;
  presets: readonly RuleToolbarPreset<TPreset>[];
  selectedNeighborhoodId: string;
  stateCount: number;
  survival: readonly number[];
  onBirthChange: (counts: number[]) => void;
  onNeighborhoodChange: (neighborhood: TNeighborhood) => void;
  onPresetSelect: (preset: TPreset) => void;
  onRequestClose: (restoreFocus?: boolean) => void;
  onStateCountChange: (stateCount: number) => void;
  onSurvivalChange: (counts: number[]) => void;
}) {
  const neighborhoodControls = (
    <RuleNeighborhoodSegment
      options={neighborhoodOptions}
      selectedId={selectedNeighborhoodId}
      onChange={onNeighborhoodChange}
    />
  );

  if (page === 'presets') {
    const presetItems: readonly ToolbarOptionPanelItem<
      RuleToolbarPreset<TPreset>
    >[] = presets.map((preset) => ({
      ariaLabel: [
        preset.name,
        preset.notation,
        preset.cautionMessage,
      ].filter(Boolean).join(', '),
      content: (
        <span className="rule-toolbar-preset-content">
          <span className="rule-toolbar-preset-title">
            {preset.familyLabel && (
              <span className="rule-toolbar-preset-family">
                {preset.familyLabel}
              </span>
            )}
            <span>{preset.name}</span>
          </span>
          <span
            className="rule-toolbar-preset-notation"
            title={preset.notation}
          >
            {preset.notation}
          </span>
        </span>
      ),
      id: preset.id,
      selected: preset.selected,
      value: preset,
    }));

    return (
      <div className="rule-toolbar-context is-presets">
        <ToolbarOptionPanel
          ariaLabel="Rule presets"
          autoFocus={autoFocus}
          emptyContent="Choose a standard neighborhood to view its presets."
          headerActions={neighborhoodControls}
          items={presetItems}
          title="Presets"
          onBack={onRequestClose}
          onSelect={(item, event) => {
            onPresetSelect(item.value.value);
            onRequestClose(event.detail === 0);
          }}
        />
      </div>
    );
  }

  return (
    <RuleToolbarEditor
      birth={birth}
      headerActions={neighborhoodControls}
      maxNeighborCount={maxNeighborCount}
      stateCount={stateCount}
      survival={survival}
      onBirthChange={onBirthChange}
      onRequestClose={onRequestClose}
      onStateCountChange={onStateCountChange}
      onSurvivalChange={onSurvivalChange}
    />
  );
}

function RuleToolbarEditor({
  birth,
  headerActions,
  maxNeighborCount,
  stateCount,
  survival,
  onBirthChange,
  onRequestClose,
  onStateCountChange,
  onSurvivalChange,
}: {
  birth: readonly number[];
  headerActions: ReactNode;
  maxNeighborCount: number;
  stateCount: number;
  survival: readonly number[];
  onBirthChange: (counts: number[]) => void;
  onRequestClose: (restoreFocus?: boolean) => void;
  onStateCountChange: (stateCount: number) => void;
  onSurvivalChange: (counts: number[]) => void;
}) {
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(null);

  return (
    <div className="rule-toolbar-context is-editor">
      <div className="rule-toolbar-header">
        <ToolbarButton
          label="Back"
          onClick={(event) => onRequestClose(event.detail === 0)}
        >
          <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
        </ToolbarButton>
        <span className="rule-toolbar-title">Rule</span>
        {headerActions}
      </div>

      <div className="rule-toolbar-editor-shell overlay-scrollbar-host">
        <div ref={setScrollElement} className="rule-toolbar-editor-body">
          <RuleToolbarTransitionControls
            birth={birth}
            maxNeighborCount={maxNeighborCount}
            stateCount={stateCount}
            survival={survival}
            onBirthChange={onBirthChange}
            onStateCountChange={onStateCountChange}
            onSurvivalChange={onSurvivalChange}
          />
        </div>
        <OverlayScrollbar scrollElement={scrollElement} />
      </div>
    </div>
  );
}

function RuleNeighborhoodSegment<TNeighborhood extends string>({
  options,
  selectedId,
  onChange,
}: {
  options: readonly RuleToolbarNeighborhoodOption<TNeighborhood>[];
  selectedId: string;
  onChange: (neighborhood: TNeighborhood) => void;
}) {
  return (
    <div
      aria-label="Rule neighborhood"
      className="rule-toolbar-neighborhoods"
      role="radiogroup"
      onKeyDown={handleNeighborhoodKeyDown}
    >
      {options.map((option) => {
        const selected = option.id === selectedId;

        return (
          <Button
            key={option.id}
            aria-label={option.label}
            aria-checked={selected}
            className="rule-toolbar-neighborhood-option"
            role="radio"
            tabIndex={selected ? 0 : -1}
            title={option.label}
            onClick={() => {
              if (!selected) {
                onChange(option.value);
              }
            }}
          >
            {option.shortLabel}
          </Button>
        );
      })}
    </div>
  );
}

function handleNeighborhoodKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (
    event.key !== 'ArrowDown'
    && event.key !== 'ArrowLeft'
    && event.key !== 'ArrowRight'
    && event.key !== 'ArrowUp'
    && event.key !== 'Home'
    && event.key !== 'End'
  ) {
    return;
  }

  const options = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      '[role="radio"]:not(:disabled)',
    ),
  );

  if (options.length === 0) {
    return;
  }

  event.preventDefault();
  const currentIndex = options.indexOf(
    document.activeElement as HTMLButtonElement,
  );
  let nextIndex: number;

  if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = options.length - 1;
  } else {
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown'
      ? 1
      : -1;
    nextIndex = currentIndex < 0
      ? (direction > 0 ? 0 : options.length - 1)
      : (currentIndex + direction + options.length) % options.length;
  }

  options[nextIndex].focus();
  options[nextIndex].click();
}
