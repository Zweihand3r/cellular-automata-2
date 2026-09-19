import { ChevronDown } from 'lucide-react';
import {
  useLayoutEffect,
  useRef,
  useState,
  type MouseEventHandler,
} from 'react';
import { ToolbarButton } from '../ToolbarButton';
import './ToolbarSelect.css';

export function ToolbarSelectTrigger({
  className,
  disabled = false,
  label,
  text,
  onClick,
}: {
  className?: string;
  disabled?: boolean;
  label: string;
  text: string;
  onClick: MouseEventHandler<HTMLButtonElement>;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isTextOverflowing, setIsTextOverflowing] = useState(false);

  useLayoutEffect(() => {
    const textElement = buttonRef.current?.querySelector<HTMLElement>(
      '.toolbar-button-text',
    );

    if (!textElement) {
      return undefined;
    }

    const updateOverflow = () => {
      setIsTextOverflowing(
        textElement.scrollWidth > textElement.clientWidth,
      );
    };
    const resizeObserver = new ResizeObserver(updateOverflow);

    updateOverflow();
    resizeObserver.observe(textElement);

    return () => resizeObserver.disconnect();
  }, [text]);

  const classes = [
    'toolbar-select-trigger',
    isTextOverflowing ? 'has-overflowing-text' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <ToolbarButton
      ref={buttonRef}
      ariaHasPopup="listbox"
      className={classes}
      disabled={disabled}
      iconPosition="end"
      label={label}
      text={text}
      onClick={onClick}
    >
      <ChevronDown aria-hidden="true" strokeWidth={2.25} />
    </ToolbarButton>
  );
}
