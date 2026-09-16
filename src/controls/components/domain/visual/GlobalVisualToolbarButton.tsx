import { Palette } from 'lucide-react';
import type {
  VisualLayerId,
  VisualLayers,
} from '../../../../constants/visualLayers';
import { useExpandingToolbarControl } from '../../../hooks/useExpandingToolbarControl';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import { PopoverTrigger } from '../../ui/PopoverTrigger';
import { ToolbarButton } from '../../ui/ToolbarButton';
import '../../ui/ExpandingToolbarControl.css';
import { VisualLayerToggleGroup } from './VisualLayerToggleGroup';
import { VisualPresetMenuContent } from './VisualPresetMenu';
import './GlobalVisualToolbarButton.css';

export function GlobalVisualToolbarButton({
  visualLayers,
  onExpandedChange,
  onSelectPreset,
  onToggle,
}: {
  visualLayers: VisualLayers;
  onExpandedChange: (expanded: boolean) => void;
  onSelectPreset: (preset: VisualPreset) => void;
  onToggle: (layer: VisualLayerId) => void;
}) {
  const {
    clearCloseTimer,
    close,
    controlId,
    isExpanded,
    open,
    rootRef,
    scheduleHoverClose,
    triggerRef,
  } = useExpandingToolbarControl({
    initialFocusSelector: '.visual-toolbar-segments button:not(:disabled)',
    onExpandedChange,
  });

  return (
    <PopoverTrigger
      popoverClassName="preset-menu visual-preset-menu"
      popoverLabel="Visual presets"
      popoverRole="menu"
      popoverTrigger="context-menu"
      onPrimaryAction={open}
      renderTrigger={({
        ariaControls,
        ariaExpanded,
        ariaHasPopup,
        disabled,
        onClick,
        onContextMenu,
        triggerRef: popoverTriggerRef,
      }) => (
        <div
          ref={rootRef}
          className={`expanding-toolbar-control global-visual-toolbar-button${isExpanded ? ' is-expanded' : ''}`}
          onContextMenu={(event) => {
            close();
            onContextMenu?.(event);
          }}
          onPointerEnter={clearCloseTimer}
          onPointerLeave={scheduleHoverClose}
        >
          <div className="expanding-toolbar-control-expander">
            <div className="expanding-toolbar-control-trigger">
              <ToolbarButton
                ref={(button) => {
                  triggerRef.current = button;
                  popoverTriggerRef.current = button;
                }}
                ariaControls={isExpanded ? controlId : ariaControls}
                ariaExpanded={isExpanded || ariaExpanded}
                ariaHasPopup={isExpanded ? undefined : ariaHasPopup}
                disabled={isExpanded || disabled}
                inputHints={[
                  { input: 'lmb', label: 'Visual layers' },
                  { input: 'rmb', label: 'Visual presets' },
                ]}
                label="Visual shortcuts"
                onClick={onClick}
                onContextMenu={(event) => {
                  event.stopPropagation();
                  close();
                  onContextMenu?.(event);
                }}
              >
                <Palette aria-hidden="true" size={18} strokeWidth={2.25} />
              </ToolbarButton>
            </div>
            <div
              id={controlId}
              aria-hidden={!isExpanded}
              className="expanding-toolbar-control-content visual-toolbar-segments"
            >
              <VisualLayerToggleGroup
                disabled={!isExpanded}
                visualLayers={visualLayers}
                onToggle={onToggle}
              />
            </div>
          </div>
        </div>
      )}
    >
      {({ closePopover }) => (
        <VisualPresetMenuContent
          onSelectPreset={(preset, event) => {
            onSelectPreset(preset);
            closePopover({ restoreFocus: event.detail === 0 });
          }}
        />
      )}
    </PopoverTrigger>
  );
}
