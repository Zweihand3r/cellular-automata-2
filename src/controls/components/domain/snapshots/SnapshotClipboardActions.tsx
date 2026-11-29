import { ClipboardCopy, ClipboardPaste } from 'lucide-react';
import {
  captureInstrumentSnapshot,
} from '../../../../state/snapshots/snapshotApplication';
import {
  parseInstrumentSnapshotJson,
} from '../../../../state/snapshots/snapshotCodec';
import { useInstrumentModeStore } from '../../../../state/useInstrumentModeStore';
import {
  notify,
  notifyError,
} from '../../../../state/useNotificationStore';
import { useSnapshotStore } from '../../../../state/useSnapshotStore';
import { Button } from '../../ui/Button';
import './SnapshotClipboardActions.css';

export function SnapshotClipboardActions() {
  const addClipboardSnapshot = useSnapshotStore((state) => state.addClipboardSnapshot);

  const copySnapshotToClipboard = async () => {
    if (!navigator.clipboard?.writeText) {
      notifyError('Clipboard unavailable.');
      return;
    }

    try {
      const instrumentMode = useInstrumentModeStore.getState().instrumentMode;
      const snapshot = captureInstrumentSnapshot(instrumentMode);

      await navigator.clipboard.writeText(JSON.stringify(snapshot, null, 2));
      notify('Copied snapshot.');
    } catch {
      notifyError('Copy failed.');
    }
  };

  const applySnapshotFromClipboard = async () => {
    if (!navigator.clipboard?.readText) {
      notifyError('Clipboard unavailable.');
      return;
    }

    try {
      const clipboardText = (await navigator.clipboard.readText()).trim();

      if (!clipboardText) {
        notifyError('Clipboard is empty.');
        return;
      }

      const snapshot = parseInstrumentSnapshotJson(clipboardText);

      if (await addClipboardSnapshot(snapshot)) {
        notify('Applied clipboard snapshot.');
      }
    } catch (error) {
      notifyError(
        error instanceof Error
          ? error.message
          : 'Clipboard JSON is invalid.',
      );
    }
  };

  return (
    <div className="snapshot-clipboard-actions">
      <div className="snapshot-clipboard-buttons">
        <Button
          fullWidth
          icon={<ClipboardCopy size={14} strokeWidth={2.4} />}
          onClick={copySnapshotToClipboard}
        >
          Copy snapshot
        </Button>
        <Button
          fullWidth
          icon={<ClipboardPaste size={14} strokeWidth={2.4} />}
          onClick={applySnapshotFromClipboard}
        >
          Apply clipboard
        </Button>
      </div>
    </div>
  );
}
