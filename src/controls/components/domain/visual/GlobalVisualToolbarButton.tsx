import { Palette } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type {
  VisualLayerId,
  VisualLayers,
} from '../../../../constants/visualLayers';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import { PopoverTrigger } from '../../ui/PopoverTrigger';
import { ToolbarButton } from '../../ui/ToolbarButton';
import { VisualLayerToggleGroup } from './VisualLayerToggleGroup';
import { VisualPresetMenuContent } from './VisualPresetMenu';
import './GlobalVisualToolbarButton.css';

const HOVER_CLOSE_DELAY_MS = 180;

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
  const [isExpanded, setIsExpanded] = useState(false);
  const controlId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedWithKeyboardRef = useRef(false);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);
  const close = useCallback(() => {
    clearCloseTimer();
    openedWithKeyboardRef.current = false;
    setIsExpanded(false);
  }, [clearCloseTimer]);

  useEffect(() => {
    onExpandedChange(isExpanded);
  }, [isExpanded, onExpandedChange]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  useEffect(() => {
    if (!isExpanded) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        close();
      }
    };
    const handleFocusIn = (event: FocusEvent) => {
      if (
        openedWithKeyboardRef.current
        && event.target instanceof Node
        && !rootRef.current?.contains(event.target)
      ) {
        close();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      close();
      requestAnimationFrame(() => triggerRef.current?.focus());
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [close, isExpanded]);

  const open = (event: MouseEvent<HTMLElement>) => {
    clearCloseTimer();
    openedWithKeyboardRef.current = event.detail === 0;
    setIsExpanded(true);

    if (openedWithKeyboardRef.current) {
      requestAnimationFrame(() => {
        rootRef.current?.querySelector<HTMLButtonElement>(
          '.visual-toolbar-segments button:not(:disabled)',
        )?.focus();
      });
    }
  };
  const scheduleHoverClose = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || openedWithKeyboardRef.current) {
      return;
    }

    clearCloseTimer();
    closeTimerRef.current = setTimeout(close, HOVER_CLOSE_DELAY_MS);
  };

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
          className={`global-visual-toolbar-button${isExpanded ? ' is-expanded' : ''}`}
          onContextMenu={(event) => {
            close();
            onContextMenu?.(event);
          }}
          onPointerEnter={clearCloseTimer}
          onPointerLeave={scheduleHoverClose}
        >
          <div className="visual-toolbar-expander">
            <div className="visual-toolbar-trigger-holder">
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
              className="visual-toolbar-segments"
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
