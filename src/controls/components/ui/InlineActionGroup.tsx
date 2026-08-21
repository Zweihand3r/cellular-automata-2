import type {
  ButtonHTMLAttributes,
  ReactNode,
} from 'react';
import { Children, Fragment, isValidElement } from 'react';
import './InlineActionGroup.css';

export function InlineActionGroup({
  ariaLabel,
  children,
  className,
  compact = false,
  separator,
}: {
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  compact?: boolean;
  separator?: ReactNode;
}) {
  const separatedActions = separator === undefined
    ? children
    : Children.toArray(children).map((action, index) => (
        <Fragment
          key={isValidElement(action) && action.key !== null
            ? action.key
            : index}
        >
          {index > 0 && (
            <span aria-hidden="true" className="inline-action-separator">
              {separator}
            </span>
          )}
          {action}
        </Fragment>
      ));

  return (
    <span
      aria-label={ariaLabel}
      className={[
        'inline-action-group',
        compact ? 'is-compact' : '',
        separator !== undefined ? 'has-separators' : '',
        className,
      ].filter(Boolean).join(' ')}
      role="group"
    >
      {separatedActions}
    </span>
  );
}

export function InlineActionButton({
  children,
  className,
  ...buttonProps
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const classes = ['inline-action-button', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...buttonProps}
      type="button"
      className={classes}
    >
      {children}
    </button>
  );
}
