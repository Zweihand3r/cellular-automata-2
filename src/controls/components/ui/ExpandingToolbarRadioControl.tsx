import type {
  CSSProperties,
  KeyboardEvent,
  MouseEvent,
  MouseEventHandler,
  ReactNode,
  RefObject,
} from 'react';
import { useExpandingToolbarControl } from '../../hooks/useExpandingToolbarControl';
import { ToolbarButton } from './ToolbarButton';
import './ExpandingToolbarControl.css';
import './ExpandingToolbarRadioControl.css';

export type ExpandingToolbarRadioOption<TValue extends string> = {
  value: TValue;
  label: string;
  icon: ReactNode;
  contextMenuLabel?: string;
  onContextMenu?: MouseEventHandler<HTMLButtonElement>;
};

export function ExpandingToolbarRadioControl<TValue extends string>({
  buttonRef,
  expandLabel,
  label,
  options,
  value,
  onChange,
  onExpandedChange,
}: {
  buttonRef?: RefObject<HTMLButtonElement | null>;
  expandLabel: string;
  label: string;
  options: readonly ExpandingToolbarRadioOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  onExpandedChange: (expanded: boolean) => void;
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
      '.expanding-toolbar-radio-options [role="radio"][aria-checked="true"]:not(:disabled)',
    onExpandedChange,
  });
  const currentOption = options.find((option) => option.value === value) ?? options[0];

  if (!currentOption) {
    return null;
  }

  const openContextMenu = (
    option: ExpandingToolbarRadioOption<TValue>,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    close();
    option.onContextMenu?.(event);
  };
  const style = {
    '--expanding-toolbar-control-width': `calc(var(--control-toolbar-size) * ${options.length} - ${options.length - 1}px)`,
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`expanding-toolbar-control${isExpanded ? ' is-expanded' : ''}`}
      style={style}
      onContextMenu={(event) => event.preventDefault()}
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
              { input: 'lmb', label: expandLabel },
              ...(currentOption.contextMenuLabel
                ? [{ input: 'rmb' as const, label: currentOption.contextMenuLabel }]
                : []),
            ]}
            label={`${label}: ${currentOption.label}`}
            onClick={open}
            onContextMenu={currentOption.onContextMenu
              ? (event) => openContextMenu(currentOption, event)
              : undefined}
          >
            {currentOption.icon}
          </ToolbarButton>
        </div>

        <div
          id={controlId}
          aria-hidden={!isExpanded}
          aria-label={label}
          className="expanding-toolbar-control-content expanding-toolbar-radio-options"
          role="radiogroup"
          onKeyDown={handleRadioKeyDown}
        >
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <ToolbarButton
                key={option.value}
                ariaChecked={selected}
                className="expanding-toolbar-radio-option"
                disabled={!isExpanded}
                inputHints={option.contextMenuLabel
                  ? [
                      { input: 'lmb', label: `Select ${option.label}` },
                      { input: 'rmb', label: option.contextMenuLabel },
                    ]
                  : undefined}
                label={option.label}
                role="radio"
                tabIndex={selected ? 0 : -1}
                onClick={(event) => {
                  const restoreFocus = event.detail === 0;
                  onChange(option.value);
                  close();
                  if (restoreFocus) {
                    requestAnimationFrame(() => triggerRef.current?.focus());
                  }
                }}
                onContextMenu={option.onContextMenu
                  ? (event) => openContextMenu(option, event)
                  : undefined}
              >
                {option.icon}
              </ToolbarButton>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function handleRadioKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight'
    && event.key !== 'Home' && event.key !== 'End') {
    return;
  }

  const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(
    '[role="radio"]:not(:disabled)',
  ));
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
