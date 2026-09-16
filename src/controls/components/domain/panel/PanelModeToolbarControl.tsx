import {
  AppWindow,
  PanelRight,
  RectangleHorizontal,
  type LucideIcon,
} from 'lucide-react';
import type { KeyboardEvent } from 'react';
import type { ControlPanelMode } from '../../../../state/useUiStore';
import { useExpandingToolbarControl } from '../../../hooks/useExpandingToolbarControl';
import { ToolbarButton } from '../../ui/ToolbarButton';
import '../../ui/ExpandingToolbarControl.css';
import './PanelModeToolbarControl.css';

type PanelModeOption = {
  icon: LucideIcon;
  id: ControlPanelMode;
  label: string;
};

const panelModeOptions: readonly PanelModeOption[] = [
  {
    icon: AppWindow,
    id: 'undocked-full',
    label: 'Undocked full controls',
  },
  {
    icon: RectangleHorizontal,
    id: 'undocked-toolbar',
    label: 'Undocked toolbar only',
  },
  {
    icon: PanelRight,
    id: 'docked',
    label: 'Docked controls',
  },
];

export function PanelModeToolbarControl({
  mode,
  onExpandedChange,
  onModeChange,
}: {
  mode: ControlPanelMode;
  onExpandedChange: (expanded: boolean) => void;
  onModeChange: (mode: ControlPanelMode) => void;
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
    initialFocusSelector:
      '.panel-mode-toolbar-options [role="radio"][aria-checked="true"]:not(:disabled)',
    onExpandedChange,
  });
  const currentOption = panelModeOptions.find((option) => option.id === mode)
    ?? panelModeOptions[0];
  const CurrentModeIcon = currentOption.icon;

  return (
    <div
      ref={rootRef}
      className={`expanding-toolbar-control panel-mode-toolbar-control${isExpanded ? ' is-expanded' : ''}`}
      onPointerEnter={clearCloseTimer}
      onPointerLeave={scheduleHoverClose}
    >
      <div className="expanding-toolbar-control-expander">
        <div className="expanding-toolbar-control-trigger">
          <ToolbarButton
            ref={triggerRef}
            ariaControls={isExpanded ? controlId : undefined}
            ariaExpanded={isExpanded}
            disabled={isExpanded}
            inputHints={[{ input: 'lmb', label: 'Panel modes' }]}
            label={`Panel mode: ${currentOption.label}`}
            onClick={open}
          >
            <CurrentModeIcon aria-hidden="true" size={18} strokeWidth={2.25} />
          </ToolbarButton>
        </div>

        <div
          id={controlId}
          aria-hidden={!isExpanded}
          aria-label="Panel mode"
          className="expanding-toolbar-control-content panel-mode-toolbar-options"
          role="radiogroup"
          onKeyDown={handleRadioKeyDown}
        >
          {panelModeOptions.map((option) => {
            const Icon = option.icon;
            const selected = option.id === mode;

            return (
              <ToolbarButton
                key={option.id}
                ariaChecked={selected}
                className="panel-mode-toolbar-option"
                disabled={!isExpanded}
                label={option.label}
                role="radio"
                tabIndex={selected ? 0 : -1}
                onClick={(event) => {
                  const restoreFocus = event.detail === 0;

                  onModeChange(option.id);
                  close();

                  if (restoreFocus) {
                    requestAnimationFrame(() => triggerRef.current?.focus());
                  }
                }}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={2.25} />
              </ToolbarButton>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function handleRadioKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (
    event.key !== 'ArrowLeft'
    && event.key !== 'ArrowRight'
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
  const currentIndex = options.indexOf(document.activeElement as HTMLButtonElement);
  let nextIndex: number;

  if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = options.length - 1;
  } else {
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    nextIndex = currentIndex < 0
      ? (direction > 0 ? 0 : options.length - 1)
      : (currentIndex + direction + options.length) % options.length;
  }

  options[nextIndex].focus();
  options[nextIndex].click();
}
