import { useEffect } from 'react';
import { MAX_BRUSH_SIZE_CELLS } from '../../constants/defaults';
import { getInstrumentViewMode } from '../../constants/instrumentModes';
import { isFlyMovementKey } from '../../simulation/camera/FlyCameraController';
import {
  applySnapshotClipboardText,
  createSnapshotClipboardText,
} from '../../state/snapshots/snapshotClipboard';
import { useInstrumentModeStore } from '../../state/useInstrumentModeStore';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { notify, notifyError } from '../../state/useNotificationStore';
import { clamp } from '../../utilities/numberUtils';
import {
  findShortcut,
  MAX_SPEED_STEPS_PER_SECOND,
  MIN_SPEED_STEPS_PER_SECOND,
} from './instrumentKeymap';

/**
 * Global keyboard, wheel, and clipboard input for the instrument. Key bindings
 * live in the keymap; this hook only routes events to it.
 */
export function useInstrumentShortcuts() {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent, bubble: boolean) => {
      if (event.defaultPrevented || event.repeat || isFlyMovementKey(event)) {
        return;
      }

      if (isTextEntryTarget(event.target)) {
        // Keep the browser's Save page dialog away while typing.
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
          event.preventDefault();
        }
        return;
      }

      const view = getCurrentShortcutView();
      const entry = findShortcut(event, view, bubble);

      if (!entry?.run) {
        return;
      }

      if (entry.run({ event, view }) !== false) {
        event.preventDefault();
      }
    };
    const handleCaptureKeyDown = (event: KeyboardEvent) => handleKeyDown(event, false);
    const handleBubbleKeyDown = (event: KeyboardEvent) => handleKeyDown(event, true);

    // Ctrl/Cmd+C and V copy or paste the configuration unless text is involved.
    const handleCopy = (event: ClipboardEvent) => {
      if (
        event.defaultPrevented
        || isTextEntryTarget(event.target)
        || !event.clipboardData
        || (window.getSelection()?.toString() ?? '') !== ''
      ) {
        return;
      }

      try {
        event.clipboardData.setData('text/plain', createSnapshotClipboardText());
        event.preventDefault();
        notify('Copied snapshot.');
      } catch {
        notifyError('Copy failed.');
      }
    };
    const handlePaste = (event: ClipboardEvent) => {
      if (event.defaultPrevented || isTextEntryTarget(event.target) || !event.clipboardData) {
        return;
      }

      event.preventDefault();
      void applySnapshotClipboardText(event.clipboardData.getData('text/plain'));
    };

    const handleWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        useInstrumentModeStore.getState().instrumentMode !== '2d' ||
        !(event.target instanceof Element) ||
        !event.target.closest('.automata-canvas')
      ) {
        return;
      }

      const direction = event.deltaY < 0 ? 1 : -1;
      const state = useInstrumentStore.getState();

      if (state.displayMode !== 'flat') {
        return;
      }

      if (event.shiftKey) {
        event.preventDefault();
        state.setSpeed(clamp(
          state.speed + direction,
          MIN_SPEED_STEPS_PER_SECOND,
          MAX_SPEED_STEPS_PER_SECOND,
        ));
        return;
      }

      if (state.activeCanvasTool === 'brush') {
        event.preventDefault();

        if (state.brushShape === 'pattern') {
          return;
        }

        state.setBrushSize(clamp(state.brushSize + direction, 1, MAX_BRUSH_SIZE_CELLS));
      }
    };

    window.addEventListener('keydown', handleCaptureKeyDown, true);
    window.addEventListener('keydown', handleBubbleKeyDown);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleCaptureKeyDown, true);
      window.removeEventListener('keydown', handleBubbleKeyDown);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);
}

function getCurrentShortcutView() {
  return getInstrumentViewMode(
    useInstrumentModeStore.getState().instrumentMode,
    useInstrumentStore.getState().displayMode,
  );
}

function isTextEntryTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const textEntryTarget = target.closest('input, textarea, [contenteditable="true"]');

  if (textEntryTarget instanceof HTMLTextAreaElement) {
    return true;
  }

  if (textEntryTarget instanceof HTMLInputElement) {
    return isTextInputType(textEntryTarget.type);
  }

  return textEntryTarget !== null;
}

function isTextInputType(type: string) {
  return [
    '',
    'date',
    'datetime-local',
    'email',
    'month',
    'number',
    'password',
    'search',
    'tel',
    'text',
    'time',
    'url',
    'week',
  ].includes(type);
}
