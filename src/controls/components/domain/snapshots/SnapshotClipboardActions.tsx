import { useEffect, useRef, useState } from 'react';
import { ClipboardCopy, ClipboardPaste } from 'lucide-react';
import {
  captureInstrumentSnapshot,
} from '../../../../state/snapshots/snapshotApplication';
import {
  parseInstrumentSnapshotJson,
} from '../../../../state/snapshots/snapshotCodec';
import { useInstrumentModeStore } from '../../../../state/useInstrumentModeStore';
import { useSnapshotStore } from '../../../../state/useSnapshotStore';
import { Button } from '../../ui/Button';
import './SnapshotClipboardActions.css';

type ClipboardStatus = {
  tone: 'success' | 'error';
  message: string;
} | null;

export function SnapshotClipboardActions() {
  const addClipboardSnapshot = useSnapshotStore((state) => state.addClipboardSnapshot);
  const [status, setStatus] = useState<ClipboardStatus>(null);
  const statusTimeoutRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (statusTimeoutRef.current !== null) {
      window.clearTimeout(statusTimeoutRef.current);
    }
  }, []);

  const showStatus = (nextStatus: ClipboardStatus) => {
    if (statusTimeoutRef.current !== null) {
      window.clearTimeout(statusTimeoutRef.current);
    }

    setStatus(nextStatus);
    statusTimeoutRef.current = window.setTimeout(() => {
      setStatus(null);
      statusTimeoutRef.current = null;
    }, nextStatus?.tone === 'error' ? 2600 : 1600);
  };

  const copySnapshotToClipboard = async () => {
    if (!navigator.clipboard?.writeText) {
      showStatus({ tone: 'error', message: 'Clipboard unavailable.' });
      return;
    }

    try {
      const instrumentMode = useInstrumentModeStore.getState().instrumentMode;
      const snapshot = captureInstrumentSnapshot(instrumentMode);

      await navigator.clipboard.writeText(JSON.stringify(snapshot, null, 2));
      showStatus({ tone: 'success', message: 'Copied snapshot.' });
    } catch {
      showStatus({ tone: 'error', message: 'Copy failed.' });
    }
  };

  const applySnapshotFromClipboard = async () => {
    if (!navigator.clipboard?.readText) {
      showStatus({ tone: 'error', message: 'Clipboard unavailable.' });
      return;
    }

    try {
      const clipboardText = (await navigator.clipboard.readText()).trim();

      if (!clipboardText) {
        showStatus({ tone: 'error', message: 'Clipboard is empty.' });
        return;
      }

      const snapshot = parseInstrumentSnapshotJson(clipboardText);

      addClipboardSnapshot(snapshot);
      showStatus({ tone: 'success', message: 'Applied clipboard snapshot.' });
    } catch (error) {
      showStatus({
        tone: 'error',
        message: error instanceof Error
          ? error.message
          : 'Clipboard JSON is invalid.',
      });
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
          Copy Snapshot
        </Button>
        <Button
          fullWidth
          icon={<ClipboardPaste size={14} strokeWidth={2.4} />}
          onClick={applySnapshotFromClipboard}
        >
          Apply Clipboard
        </Button>
      </div>
      {status && (
        <div
          aria-atomic="true"
          aria-live={status.tone === 'error' ? 'assertive' : 'polite'}
          className={`snapshot-clipboard-status is-${status.tone}`}
          role={status.tone === 'error' ? 'alert' : 'status'}
        >
          {status.message}
        </div>
      )}
    </div>
  );
}
