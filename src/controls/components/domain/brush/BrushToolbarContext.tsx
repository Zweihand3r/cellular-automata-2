import { ArrowLeft, Spline, Waves } from 'lucide-react';
import type { BrushShape } from '../../../../simulation/brush/brushTypes';
import type { BrushToolbarPage } from '../../../toolbarContext';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { ToolbarSliderField } from '../../ui/ToolbarSliderField';
import { ToolbarToggle } from '../../ui/ToolbarToggle';
import {
  ToolbarOptionPanel,
  type ToolbarOptionPanelItem,
} from '../../ui/ToolbarOptionPanel';
import { ToolbarOptionPanelButton } from '../../ui/ToolbarOptionPanelButton';
import './BrushToolbarContext.css';

type BrushTipOption = {
  label: string;
  value: BrushShape;
};

export function BrushToolbarContext({
  autoFocus = false,
  brushSize,
  continuous,
  maxBrushSize,
  page,
  patternBounds,
  selectedTip,
  tipOptions,
  onBrushSizeChange,
  onContinuousChange,
  onOpenTip,
  onRequestClose,
  onReturnToControls,
  onTipChange,
}: {
  autoFocus?: boolean;
  brushSize: number;
  continuous: boolean;
  maxBrushSize: number;
  page: BrushToolbarPage;
  patternBounds?: { height: number; width: number };
  selectedTip: BrushShape;
  tipOptions: readonly BrushTipOption[];
  onBrushSizeChange: (size: number) => void;
  onContinuousChange: (continuous: boolean) => void;
  onOpenTip: (autoFocus: boolean) => void;
  onRequestClose: (restoreFocus?: boolean) => void;
  onReturnToControls: (restoreFocus?: boolean) => void;
  onTipChange: (tip: BrushShape) => void;
}) {
  const selectedTipLabel = tipOptions.find(
    (option) => option.value === selectedTip,
  )?.label ?? selectedTip;
  const tipItems: readonly ToolbarOptionPanelItem<BrushShape>[] =
    tipOptions.map((option) => ({
      ariaLabel: option.label,
      content: option.label,
      id: option.value,
      selected: option.value === selectedTip,
      value: option.value,
    }));

  if (page === 'tip') {
    return (
      <div className="brush-toolbar-context is-tip">
        <ToolbarOptionPanel
          ariaLabel="Brush tip"
          autoFocus={autoFocus}
          items={tipItems}
          title="Brush tip"
          onBack={onReturnToControls}
          onSelect={(item, event) => {
            if (item.value !== selectedTip) {
              onTipChange(item.value);
            }
            onReturnToControls(event.detail === 0);
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-label="Brush controls"
      className="brush-toolbar-context is-controls"
      role="group"
    >
      <ToolbarOptionPanelButton
        className="brush-toolbar-tip-trigger"
        label={`Brush tip: ${selectedTipLabel}`}
        text={selectedTipLabel}
        onClick={(event) => onOpenTip(event.detail === 0)}
      />

      <ToolbarToggle
        className="brush-toolbar-continuous-toggle"
        label="Use continuous brush application"
        pressed={continuous}
        pressedChildren={(
          <Waves aria-hidden="true" size={16} strokeWidth={2.25} />
        )}
        pressedLabel="Use stroke brush application"
        onToggle={() => onContinuousChange(!continuous)}
      >
        <Spline aria-hidden="true" size={16} strokeWidth={2.25} />
      </ToolbarToggle>

      {patternBounds ? (
        <div
          aria-label={`Pattern bounds, ${patternBounds.width} by ${patternBounds.height} cells`}
          className="brush-toolbar-bounds"
          role="status"
        >
          <span>Bounds</span>
          <output>{patternBounds.width}×{patternBounds.height}</output>
        </div>
      ) : (
        <ToolbarSliderField
          ariaLabel="Brush size"
          ariaValueText={`${brushSize} cells`}
          label="Size"
          max={maxBrushSize}
          min={1}
          output={brushSize}
          value={brushSize}
          onChange={onBrushSizeChange}
        />
      )}

      <ToolbarButton
        className="brush-toolbar-back-action"
        label="Return to main toolbar"
        onClick={(event) => onRequestClose(event.detail === 0)}
      >
        <ArrowLeft aria-hidden="true" size={18} strokeWidth={2.25} />
      </ToolbarButton>
    </div>
  );
}
