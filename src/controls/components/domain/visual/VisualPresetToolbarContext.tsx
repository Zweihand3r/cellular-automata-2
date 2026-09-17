import {
  VISUAL_PRESETS,
  type VisualPreset,
} from '../../../../constants/visualFamilyPresets';
import { useToolbarContextDismissal } from '../../../hooks/useToolbarContextDismissal';
import {
  ToolbarOptionPanel,
  type ToolbarOptionPanelItem,
} from '../../ui/ToolbarOptionPanel';
import { VisualPresetPreview } from './VisualPresetPreview';
import { formatVisualStrategy } from './visualRandomizerPresentation';
import './VisualPresetToolbarContext.css';

const visualPresetItems: readonly ToolbarOptionPanelItem<VisualPreset>[] =
  VISUAL_PRESETS.map((preset) => ({
    ariaLabel: `${preset.name}, ${formatVisualStrategy(preset.strategy)}`,
    content: (
      <span className="visual-preset-toolbar-option-content">
        <span className="visual-preset-toolbar-option-name">
          {preset.name}
        </span>
        <VisualPresetPreview preset={preset} showBackground={false} />
      </span>
    ),
    id: preset.id,
    value: preset,
  }));

export function VisualPresetToolbarContext({
  autoFocus = false,
  onRequestClose,
  onSelectPreset,
}: {
  autoFocus?: boolean;
  onRequestClose: (restoreFocus?: boolean) => void;
  onSelectPreset: (preset: VisualPreset) => void;
}) {
  const {
    rootRef,
    onPointerDownCapture,
    onPointerEnter,
    onPointerLeave,
  } = useToolbarContextDismissal({
    autoFocus,
    onRequestClose,
  });

  return (
    <div
      ref={rootRef}
      className="visual-preset-toolbar-context"
      onPointerDownCapture={onPointerDownCapture}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <ToolbarOptionPanel
        ariaLabel="Visual presets"
        autoFocus={autoFocus}
        items={visualPresetItems}
        title="Visual presets"
        onBack={(restoreFocus) => onRequestClose(Boolean(restoreFocus))}
        onSelect={(item, event) => {
          onSelectPreset(item.value);
          onRequestClose(event.detail === 0);
        }}
      />
    </div>
  );
}
