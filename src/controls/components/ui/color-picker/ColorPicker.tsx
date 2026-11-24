import { useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useColorPickerStore } from '../../../../state/useColorPickerStore';
import {
  useAnchoredPopover,
  type AnchoredPopoverDismissReason,
} from '../../../hooks/useAnchoredPopover';
import { ColorPickerPanel } from './ColorPickerPanel';
import { useColorPickerController } from './useColorPickerController';
import './ColorPicker.css';

export type ColorPickerProps = {
  'aria-label': string;
  className?: string;
  // Tooltip on the trigger.
  title?: string;
  value: string;
  onChange: (color: string) => void;
  onCommit?: (color: string) => void;
};

export function ColorPicker({
  'aria-label': ariaLabel,
  className,
  onChange,
  onCommit,
  title,
  value,
}: ColorPickerProps) {
  const addRecentColor = useColorPickerStore((state) => state.addRecentColor);
  const controller = useColorPickerController({ onChange, onCommit, value });
  const {
    cancelSession,
    commitSession,
    getLatestColor,
    initialColor,
    startSession,
  } = controller;

  const commitPicker = useCallback(() => {
    const finalColor = getLatestColor();

    commitSession();

    if (finalColor !== initialColor) {
      addRecentColor(finalColor);
    }
  }, [addRecentColor, commitSession, getLatestColor, initialColor]);

  const handleDismiss = useCallback((
    reason: AnchoredPopoverDismissReason,
  ) => {
    if (reason === 'escape') {
      cancelSession();
      return;
    }

    commitPicker();
  }, [cancelSession, commitPicker]);
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover({ onDismiss: handleDismiss });

  const openPicker = (focusPopover: boolean) => {
    startSession();
    openPopover({ focusPopover });
  };

  const closePicker = () => {
    commitPicker();
    closePopover();
  };

  return (
    <>
      <button
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        className={['color-picker-trigger', className ?? ''].filter(Boolean).join(' ')}
        title={title}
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
          position={position}
        />,
        document.body,
      )}
    </>
  );
}
