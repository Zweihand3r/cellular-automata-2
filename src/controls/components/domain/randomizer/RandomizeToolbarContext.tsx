import {
  ArrowLeft,
  ChevronDown,
  Shuffle,
  Undo,
} from 'lucide-react';
import type { MouseEvent } from 'react';
import type {
  InstrumentRandomizerFocus,
} from '../../../../state/randomizer/randomizerStrategyTypes';
import { useToolbarContextDismissal } from '../../../hooks/useToolbarContextDismissal';
import { ToolbarButton } from '../../ui/ToolbarButton';
import {
  ToolbarOptionPanel,
  type ToolbarOptionPanelItem,
} from '../../ui/ToolbarOptionPanel';
import { RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS } from './randomizerControlOptions';
import './RandomizeToolbarContext.css';

const focusLabels = Object.fromEntries(
  RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS.map((option) => [
    option.value,
    option.label,
  ]),
) as Record<InstrumentRandomizerFocus, string>;

export function RandomizeToolbarContext({
  autoFocus = false,
  canApplyPreviousSnapshot,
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
  page: 'controls' | 'strategy';
  selectedFocus: InstrumentRandomizerFocus;
  onApplyPreviousSnapshot: () => void;
  onFocusChange: (focus: InstrumentRandomizerFocus) => void;
  onOpenStrategy: (autoFocus: boolean) => void;
  onRandomizeRule: () => void;
  onRandomizeSeed: () => void;
  onRandomizeVisual: () => void;
  onRequestClose: (restoreFocus?: boolean) => void;
  onReturnToControls: (restoreFocus?: boolean) => void;
}) {
  const {
    rootRef,
    onPointerDownCapture,
    onPointerEnter,
    onPointerLeave,
  } = useToolbarContextDismissal({
    autoFocus,
    initialFocusSelector: page === 'controls'
      ? '.randomize-toolbar-strategy-trigger'
      : undefined,
    onRequestClose,
  });
  const focusItems: readonly ToolbarOptionPanelItem<InstrumentRandomizerFocus>[] =
    RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS.map((option) => ({
      ariaLabel: option.label,
      content: option.label,
      id: option.value,
      selected: option.value === selectedFocus,
      value: option.value,
    }));

  return (
    <div
      ref={rootRef}
      className={`randomize-toolbar-context is-${page}`}
      onPointerDownCapture={onPointerDownCapture}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {page === 'strategy' ? (
        <ToolbarOptionPanel
          ariaLabel="Instrument randomizer focus"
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
          <ToolbarButton
            ariaHasPopup="listbox"
            className="randomize-toolbar-strategy-trigger"
            label={`Randomizer focus: ${focusLabels[selectedFocus]}`}
            text={focusLabels[selectedFocus]}
            onClick={(event) => onOpenStrategy(event.detail === 0)}
          >
            <ChevronDown aria-hidden="true" strokeWidth={2.25} />
          </ToolbarButton>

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
