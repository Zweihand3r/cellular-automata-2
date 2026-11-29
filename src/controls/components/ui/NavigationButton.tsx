import { ChevronRight } from 'lucide-react';
import { forwardRef } from 'react';
import { Button, type ButtonProps } from './Button';
import './NavigationButton.css';

export type NavigationButtonProps = Omit<ButtonProps, 'variant'>;

/**
 * A button that opens a nested panel screen (an editor, designer, or browser).
 * Primary stays reserved for the main action, such as Play or Save.
 */
export const NavigationButton = forwardRef<HTMLButtonElement, NavigationButtonProps>(
  function NavigationButton({ children, className, ...buttonProps }, ref) {
    return (
      <Button
        ref={ref}
        {...buttonProps}
        className={['is-navigation', className].filter(Boolean).join(' ')}
      >
        {children}
        <ChevronRight
          aria-hidden="true"
          className="navigation-button-chevron"
          strokeWidth={2.4}
        />
      </Button>
    );
  },
);
