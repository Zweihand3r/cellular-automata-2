import { Palette } from 'lucide-react';
import type { MouseEvent, MouseEventHandler, RefObject } from 'react';
import type {
  VisualLayerId,
  VisualLayers,
} from '../../../../constants/visualLayers';
import type { VisualTimingLayer } from '../../../toolbarContext';
import { useExpandingToolbarControl } from '../../../hooks/useExpandingToolbarControl';
import { ToolbarButton } from '../../ui/ToolbarButton';
import '../../ui/ExpandingToolbarControl.css';
import { VisualLayerToggleGroup } from './VisualLayerToggleGroup';
import './GlobalVisualToolbarButton.css';

export function GlobalVisualToolbarButton({
  visualLayers,
  buttonRef,
  onExpandedChange,
  onPresetContextMenu,
  onTimingContextMenu,
  onToggle,
}: {
  visualLayers: VisualLayers;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  onExpandedChange: (expanded: boolean) => void;
  onPresetContextMenu: MouseEventHandler<HTMLElement>;
  onTimingContextMenu: (
    layer: VisualTimingLayer,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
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
    <div
      ref={rootRef}
      className={`expanding-toolbar-control global-visual-toolbar-button${isExpanded ? ' is-expanded' : ''}`}
      onContextMenu={(event) => {
        event.preventDefault();
        close();
        onPresetContextMenu(event);
      }}
      onPointerEnter={clearCloseTimer}
      onPointerLeave={scheduleHoverClose}
    >
      <div className="expanding-toolbar-control-expander">
        <div className="expanding-toolbar-control-trigger">
          <ToolbarButton
            ref={(button) => {
              triggerRef.current = button;
              if (buttonRef) {
                buttonRef.current = button;
              }
            }}
            ariaControls={isExpanded ? controlId : undefined}
            ariaExpanded={isExpanded}
            disabled={isExpanded}
            inputHints={[
              { input: 'lmb', label: 'Visual layers' },
              { input: 'rmb', label: 'Visual presets' },
            ]}
            label="Visual shortcuts"
            onClick={open}
            onContextMenu={(event) => {
              event.stopPropagation();
              close();
              onPresetContextMenu(event);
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
            onTimingContextMenu={(layer, event) => {
              event.stopPropagation();
              close();
              onTimingContextMenu(layer, event);
            }}
            onToggle={onToggle}
          />
        </div>
      </div>
    </div>
  );
}
