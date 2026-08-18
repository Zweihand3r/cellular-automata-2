import {
  forwardRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import './TextInput.css';

export type TextInputProps = {
  icon?: ReactNode;
  inlineAction?: ReactNode;
  type?: 'search' | 'text';
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'>;

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
function TextInput({
  'aria-invalid': ariaInvalid,
  className,
  disabled = false,
  icon,
  inlineAction,
  readOnly = false,
  type = 'text',
  ...inputProps
}, ref) {
  const isInvalid = ariaInvalid === true || ariaInvalid === 'true';
  const classes = [
    'text-input',
    icon ? 'has-icon' : '',
    inlineAction ? 'has-inline-action' : '',
    disabled ? 'is-disabled' : '',
    readOnly ? 'is-read-only' : '',
    isInvalid ? 'is-invalid' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes}>
      {icon && (
        <span className="text-input-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <input
        ref={ref}
        {...inputProps}
        aria-invalid={ariaInvalid}
        disabled={disabled}
        readOnly={readOnly}
        type={type}
      />
      {inlineAction && (
        <span className="text-input-inline-action">
          {inlineAction}
        </span>
      )}
    </span>
  );
});

export type TextInputActionProps = {
  'aria-label': string;
  icon: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'>;

export const TextInputAction = forwardRef<
  HTMLButtonElement,
  TextInputActionProps
>(function TextInputAction({
  'aria-label': ariaLabel,
  className,
  icon,
  title = ariaLabel,
  ...buttonProps
}, ref) {
  const classes = ['text-input-action', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      {...buttonProps}
      type="button"
      className={classes}
      aria-label={ariaLabel}
      title={title}
    >
      {icon}
    </button>
  );
});
