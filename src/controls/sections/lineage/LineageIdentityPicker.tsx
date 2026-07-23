import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import { Palette } from 'lucide-react';
import {
  DEFAULT_LINEAGE_IDENTITIES,
  findDefaultLineageIdentity,
} from '../../../constants/lineages';
import { clamp } from '../../../utilities/numberUtils';
import '../../components/Button.css';
import '../../components/ColorPicker.css';
import '../../components/color-picker/ColorSwatches.css';
import './LineageIdentityPicker.css';

type LineageIdentityPickerProps = {
  'aria-label': string;
  value: string;
  onSelect: (color: string) => void;
};

const POPOVER_GAP = 6;
const VIEWPORT_PADDING = 8;

export function LineageIdentityPicker({
  'aria-label': ariaLabel,
  onSelect,
  value,
}: LineageIdentityPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState({ left: 0, top: 0 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const shouldFocusPopoverRef = useRef(false);
  const selectedIdentity = findDefaultLineageIdentity(value);

  const closePicker = useCallback(() => {
    setIsOpen(false);
    shouldFocusPopoverRef.current = false;
    triggerRef.current?.focus();
  }, []);

  const updatePopoverPosition = useCallback(() => {
    const trigger = triggerRef.current;
    const popover = popoverRef.current;

    if (!trigger || !popover) {
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const maxLeft = window.innerWidth - popoverRect.width - VIEWPORT_PADDING;
    const maxTop = window.innerHeight - popoverRect.height - VIEWPORT_PADDING;
    const left = clamp(
      triggerRect.right - popoverRect.width,
      VIEWPORT_PADDING,
      Math.max(VIEWPORT_PADDING, maxLeft),
    );
    const belowTop = triggerRect.bottom + POPOVER_GAP;
    const top = belowTop <= maxTop
      ? belowTop
      : clamp(
          triggerRect.top - popoverRect.height - POPOVER_GAP,
          VIEWPORT_PADDING,
          Math.max(VIEWPORT_PADDING, maxTop),
        );

    setPopoverPosition({ left, top });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    updatePopoverPosition();

    if (shouldFocusPopoverRef.current) {
      popoverRef.current?.focus();
      shouldFocusPopoverRef.current = false;
    }

    const resizeObserver = new ResizeObserver(updatePopoverPosition);

    if (popoverRef.current) {
      resizeObserver.observe(popoverRef.current);
    }

    window.addEventListener('resize', updatePopoverPosition);
    window.addEventListener('scroll', updatePopoverPosition, true);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updatePopoverPosition);
      window.removeEventListener('scroll', updatePopoverPosition, true);
    };
  }, [isOpen, updatePopoverPosition]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node | null;

      if (
        target &&
        (triggerRef.current?.contains(target) || popoverRef.current?.contains(target))
      ) {
        return;
      }

      closePicker();
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      closePicker();
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [closePicker, isOpen]);

  const openPicker = (shouldFocusPopover: boolean) => {
    shouldFocusPopoverRef.current = shouldFocusPopover;
    setIsOpen(true);
  };

  const selectIdentity = (color: string) => {
    onSelect(color);
    closePicker();
  };

  return (
    <>
      <button
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        className="control-button is-secondary is-icon-only lineage-identity-picker-trigger"
        title={ariaLabel}
        type="button"
        onClick={(event) => (
          isOpen ? closePicker() : openPicker(event.detail === 0)
        )}
      >
        <Palette aria-hidden="true" size={16} strokeWidth={2.2} />
      </button>

      {isOpen && createPortal(
        <div
          ref={popoverRef}
          aria-label={ariaLabel}
          className="color-picker-popover lineage-identity-picker-popover"
          role="dialog"
          style={popoverPosition}
          tabIndex={-1}
        >
          <div
            aria-label="Lineage identity colors"
            className="lineage-identity-picker-grid"
            role="group"
          >
            {DEFAULT_LINEAGE_IDENTITIES.map((identity) => {
              const isSelected = identity.color === selectedIdentity?.color;

              return (
                <button
                  key={identity.color}
                  aria-label={`Use ${identity.name} Lineage`}
                  aria-pressed={isSelected}
                  className={[
                    'color-picker-swatch',
                    'lineage-identity-picker-option',
                    isSelected ? 'is-selected' : '',
                  ].filter(Boolean).join(' ')}
                  style={{
                    '--color-picker-swatch': identity.color,
                  } as CSSProperties}
                  title={`${identity.name} Lineage`}
                  type="button"
                  onClick={() => selectIdentity(identity.color)}
                />
              );
            })}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
