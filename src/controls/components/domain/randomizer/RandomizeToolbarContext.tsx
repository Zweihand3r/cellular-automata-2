import {
  ArrowLeft,
  Shuffle,
  Undo,
} from 'lucide-react';
import type { MouseEvent } from 'react';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarOptionPanelButton } from '../../ui/ToolbarOptionPanelButton';
import {
  ToolbarOptionPanel,
  type ToolbarOptionPanelItem,
} from '../../ui/ToolbarOptionPanel';
import type { RandomizerFocusOption } from './randomizerControlOptions';
import './RandomizeToolbarContext.css';

export function RandomizeToolbarContext<TFocus extends string>({
  autoFocus = false,
  canApplyPreviousSnapshot,
  focusNote,
  focusOptions,
  page,
  selectedFocus,
  onApplyPreviousSnapshot,
  onFocusChange,
  onOpenStrategy,
  onRandomizeRule,
  onRandomizeSeed,
  onRandomizeVisual,
  onRequestClose,
  onReturnToControls,
}: {
  autoFocus?: boolean;
  canApplyPreviousSnapshot: boolean;
  // Added to the Focus trigger's label when rolls cannot follow the Focus.
  focusNote?: string;
  focusOptions: readonly RandomizerFocusOption<TFocus>[];
  page: 'controls' | 'strategy';
  selectedFocus: TFocus;
  onApplyPreviousSnapshot: () => void;
  onFocusChange: (focus: TFocus) => void;
  onOpenStrategy: (autoFocus: boolean) => void;
  onRandomizeRule: () => void;
  onRandomizeSeed: () => void;
  onRandomizeVisual: () => void;
  onRequestClose: (restoreFocus?: boolean) => void;
  onReturnToControls: (restoreFocus?: boolean) => void;
}) {
  const selectedFocusLabel = focusOptions.find(
    (option) => option.value === selectedFocus,
  )?.label ?? selectedFocus;
  const focusItems: readonly ToolbarOptionPanelItem<TFocus>[] =
    focusOptions.map((option) => ({
      // Grouped options lead with the group's initial, like rule presets'
      // B and G.
      ariaLabel: option.group ? `${option.group}, ${option.label}` : option.label,
      content: option.group ? (
        <span className="randomize-toolbar-focus-option">
          <span className="randomize-toolbar-focus-group">
            {option.group.charAt(0)}
          </span>
          <span>{option.label}</span>
        </span>
      ) : option.label,
      id: option.value,
      selected: option.value === selectedFocus,
      value: option.value,
    }));

  return (
    <div
      className={`randomize-toolbar-context is-${page}`}
    >
      {page === 'strategy' ? (
        <ToolbarOptionPanel
          ariaLabel="Randomizer focus"
          autoFocus={autoFocus}
          items={focusItems}
          title="Randomizer focus"
          onBack={onReturnToControls}
          onSelect={(item, event) => {
            onFocusChange(item.value);
            onReturnToControls(event.detail === 0);
          }}
        />
      ) : (
        <div
          aria-label="Randomize controls"
          className="randomize-toolbar-controls"
          role="group"
        >
          <ToolbarOptionPanelButton
            className="randomize-toolbar-strategy-trigger"
            label={focusNote
              ? `Randomizer focus: ${selectedFocusLabel}. ${focusNote}`
              : `Randomizer focus: ${selectedFocusLabel}`}
            text={selectedFocusLabel}
            onClick={(event) => onOpenStrategy(event.detail === 0)}
          />

          <RandomizeSectionButton label="Rule" onClick={onRandomizeRule} />
          <RandomizeSectionButton label="Seed" onClick={onRandomizeSeed} />
          <RandomizeSectionButton fill label="Visual" onClick={onRandomizeVisual} />

          <ToolbarButton
            className="randomize-toolbar-icon-action"
            disabled={!canApplyPreviousSnapshot}
            label="Previous snapshot"
            onClick={onApplyPreviousSnapshot}
          >
            <Undo aria-hidden="true" strokeWidth={2.25} />
          </ToolbarButton>

          <ToolbarButton
            className="randomize-toolbar-icon-action"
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

function RandomizeSectionButton({
  fill = false,
  label,
  onClick,
}: {
  fill?: boolean;
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <ToolbarButton
      className={`randomize-toolbar-section-action${fill ? ' is-flexible' : ''}`}
      label={`Randomize ${label.toLowerCase()}`}
      text={label}
      onClick={onClick}
    >
      <Shuffle aria-hidden="true" strokeWidth={2.25} />
    </ToolbarButton>
  );
}
