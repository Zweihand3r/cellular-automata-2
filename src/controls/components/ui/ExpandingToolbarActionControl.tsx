import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { useExpandingToolbarControl } from '../../hooks/useExpandingToolbarControl';
import { ToolbarButton } from './ToolbarButton';
import './ExpandingToolbarControl.css';
import './ExpandingToolbarActionControl.css';

export type ExpandingToolbarAction<TValue extends string> = {
  value: TValue;
  label: string;
  icon: ReactNode;
};

/**
 * A toolbar button that expands into one-shot action buttons. Unlike the
 * radio variant, no action stays selected; choosing one runs it and collapses.
 */
export function ExpandingToolbarActionControl<TValue extends string>({
  actions,
  className,
  expandLabel,
  icon,
  label,
  onExpandedChange,
  onSelect,
}: {
  actions: readonly ExpandingToolbarAction<TValue>[];
  className?: string;
  expandLabel: string;
  icon: ReactNode;
  label: string;
  onExpandedChange: (expanded: boolean) => void;
  onSelect: (value: TValue) => void;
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
    initialFocusSelector: '.expanding-toolbar-action-options button:not(:disabled)',
    onExpandedChange,
  });
  const style = {
    '--expanding-toolbar-control-width': `calc(var(--control-toolbar-size) * ${actions.length} - ${actions.length - 1}px)`,
  } as CSSProperties;
  const classes = [
    'expanding-toolbar-control',
    isExpanded ? 'is-expanded' : '',
    className ?? '',
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={rootRef}
      className={classes}
      style={style}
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
            inputHints={[{ input: 'lmb', label: expandLabel }]}
            label={label}
            onClick={open}
          >
            {icon}
          </ToolbarButton>
        </div>

        <div
          id={controlId}
          aria-hidden={!isExpanded}
          aria-label={label}
          className="expanding-toolbar-control-content expanding-toolbar-action-options"
          role="group"
          onKeyDown={handleActionKeyDown}
        >
          {actions.map((action) => (
            <ToolbarButton
              key={action.value}
              className="expanding-toolbar-action-option"
              disabled={!isExpanded}
              label={action.label}
              onClick={(event) => {
                const restoreFocus = event.detail === 0;
                onSelect(action.value);
                close();
                if (restoreFocus) {
                  requestAnimationFrame(() => triggerRef.current?.focus());
                }
              }}
            >
              {action.icon}
            </ToolbarButton>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Arrow keys move focus between actions without running them. */
function handleActionKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight'
    && event.key !== 'Home' && event.key !== 'End') {
    return;
  }

  const actions = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(
    'button:not(:disabled)',
  ));
  if (actions.length === 0) {
    return;
  }

  event.preventDefault();
  const currentIndex = actions.indexOf(document.activeElement as HTMLButtonElement);
  let nextIndex: number;
  if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = actions.length - 1;
  } else {
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    nextIndex = currentIndex < 0
      ? (direction > 0 ? 0 : actions.length - 1)
      : (currentIndex + direction + actions.length) % actions.length;
  }
  actions[nextIndex].focus();
}
