import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useColorPickerStore } from '../../state/useColorPickerStore';
import { clamp } from '../../utilities/numberUtils';
import { ColorPickerPanel } from './color-picker/ColorPickerPanel';
import { useColorPickerController } from './color-picker/useColorPickerController';
import './ColorPicker.css';

export type ColorPickerProps = {
  'aria-label': string;
  className?: string;
  value: string;
  onChange: (color: string) => void;
  onCommit?: (color: string) => void;
};

const POPOVER_GAP = 6;
const VIEWPORT_PADDING = 8;

export function ColorPicker({
  'aria-label': ariaLabel,
  className,
  onChange,
  onCommit,
  value,
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState({ left: 0, top: 0 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const shouldFocusPopoverRef = useRef(false);
  const addRecentColor = useColorPickerStore((state) => state.addRecentColor);
  const controller = useColorPickerController({ onChange, onCommit, value });
  const {
    cancelSession,
    commitSession,
    getLatestColor,
    initialColor,
    startSession,
  } = controller;

  const closePicker = useCallback(() => {
    const finalColor = getLatestColor();

    commitSession();

    if (finalColor !== initialColor) {
      addRecentColor(finalColor);
    }

    setIsOpen(false);
    shouldFocusPopoverRef.current = false;
    triggerRef.current?.focus();
  }, [addRecentColor, commitSession, getLatestColor, initialColor]);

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
      cancelSession();
      setIsOpen(false);
      shouldFocusPopoverRef.current = false;
      triggerRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [cancelSession, closePicker, isOpen]);

  const openPicker = (shouldFocusPopover: boolean) => {
    shouldFocusPopoverRef.current = shouldFocusPopover;
    startSession();
    setIsOpen(true);
  };

  return (
    <>
      <button
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        className={['color-picker-trigger', className ?? ''].filter(Boolean).join(' ')}
        type="button"
        onClick={(event) => isOpen ? closePicker() : openPicker(event.detail === 0)}
      >
        <span
          aria-hidden="true"
          className="color-picker-trigger-preview"
          style={{ backgroundColor: controller.color }}
        />
      </button>

      {isOpen && createPortal(
        <ColorPickerPanel
          ref={popoverRef}
          ariaLabel={ariaLabel}
          controller={controller}
          position={popoverPosition}
        />,
        document.body,
      )}
    </>
  );
}
