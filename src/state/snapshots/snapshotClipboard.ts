import { useInstrumentModeStore } from '../useInstrumentModeStore';
import { notify, notifyError } from '../useNotificationStore';
import { useSnapshotStore } from '../useSnapshotStore';
import { captureInstrumentSnapshot } from './snapshotApplication';
import { parseInstrumentSnapshotJson } from './snapshotCodec';

/**
 * Shared by the Snapshots screen buttons (async Clipboard API) and the
 * Ctrl/Cmd+C/V shortcuts (native clipboard events, which need no permission).
 */
export function createSnapshotClipboardText() {
  const snapshot = captureInstrumentSnapshot(
    useInstrumentModeStore.getState().instrumentMode,
  );
  return JSON.stringify(snapshot, null, 2);
}

/** Parses and applies snapshot JSON, reporting the outcome as a notification. */
export async function applySnapshotClipboardText(text: string) {
  const clipboardText = text.trim();

  if (!clipboardText) {
    notifyError('Clipboard is empty.');
    return;
  }

  try {
    const snapshot = parseInstrumentSnapshotJson(clipboardText);

    if (await useSnapshotStore.getState().addClipboardSnapshot(snapshot)) {
      notify('Applied clipboard snapshot.');
    }
  } catch (error) {
    notifyError(
      error instanceof Error
        ? error.message
        : 'Clipboard JSON is invalid.',
    );
  }
}
